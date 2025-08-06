import { S3Client, ListObjectsV2Command, GetObjectCommand, ListObjectsV2CommandOutput, GetObjectCommandOutput } from '@aws-sdk/client-s3';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { FeatureOwnershipService } from './featureOwnershipService';
import { AwsS3Helper } from '../utils/awsS3Helper';
import { S3TestReport, DetailedTestReport, TestSuite, TestDurationData, TestData } from '../types';

interface IntegrationTestStats {
  expected: number;
  skipped: number;
  unexpected: number;
  flaky: number;
  duration: number;
  startTime?: string;
}

interface IntegrationTestReport {
  suites: {
    title: string;
    specs: {
      title: string;
      ok: boolean;
      tags: string[];
      tests: Array<{
        title: string;
        status: string;
        results: Array<{
          status: string;
          duration: number;
        }>;
      }>;
    }[];
  }[];
  stats: {
    expected: number;
    skipped: number;
    unexpected: number;
    flaky: number;
    duration: number;
    startTime: string;
  };
}

export class IntegrationTestService {
  private s3Client: S3Client;
  private readonly bucketName: string;
  private readonly featureOwnershipService: FeatureOwnershipService;
  private featureOwnershipLoaded: boolean = false;
  
  constructor() {
    this.featureOwnershipService = new FeatureOwnershipService();
    
    this.bucketName = process.env.AWS_PLAYWRIGHT_BUCKET_NAME ?? '';
    
    // Use the common AWS S3 helper to create the S3 client
    this.s3Client = AwsS3Helper.createS3Client({
      bucketName: this.bucketName,
      serviceName: 'IntegrationTestService'
    });
  }

  private async preloadFeatureOwnership(): Promise<void> {
    try {
      await this.featureOwnershipService.loadFeatureOwnershipData();
      this.featureOwnershipLoaded = true;
      logger.log('Feature ownership data preloaded successfully');
    } catch (error) {
      logger.error('Failed to preload feature ownership data:', error);
      // Continue without feature ownership data
    }
  }

  async getIntegrationTestReports(): Promise<{ tests: S3TestReport[], latestStats: IntegrationTestStats }> {
    try {
      try {
        // Try S3 first
        let response;
        let foundContents = false;
        let usedPrefix = '';
        
          logger.log(`Trying S3 prefix: in bucket "${this.bucketName}"`);
          
          const command = new ListObjectsV2Command({
            Bucket: this.bucketName,
            Prefix: 'studocu-frontend-integration/main/',
            MaxKeys: 5000  
          });
          
          logger.log('ListObjectsV2Command parameters:', {
            bucket: this.bucketName,
            prefix: 'studocu-frontend-integration/main/',
            maxKeys: 5000
          });
          
          try {
            response = await this.executeS3CommandWithRegionHandling<ListObjectsV2CommandOutput>(command);
            
            logger.log(`S3 ListObjects response for prefix "studocu-frontend-integration/main/":`, {
              hasContents: !!response.Contents,
              contentsLength: response.Contents?.length || 0,
              isTruncated: response.IsTruncated,
              keyCount: response.KeyCount,
              prefix: response.Prefix,
              firstFewKeys: response.Contents?.slice(0, 5).map(item => ({
                key: item.Key,
                size: item.Size,
                lastModified: item.LastModified?.toISOString()
              }))
            });
            
            if (response.Contents && response.Contents.length > 0) {
              usedPrefix = 'studocu-frontend-integration/main/';
              foundContents = true;
              logger.log(`Found ${response.Contents.length} files with prefix "${usedPrefix}"`);
            } else {
              logger.log(`No files found with prefix "${usedPrefix}"`);
            }
          } catch (err) {
            logger.error(`Error listing S3 objects with :`, err);
          }

        
        if (!foundContents || !response || !response.Contents || response.Contents.length === 0) {
          logger.error('No files found in any attempted folder paths', {
            bucketName: this.bucketName,
            responseStatus: !response ? "null" : "exists",
            contentsStatus: !response?.Contents ? "null or empty" : `${response.Contents.length} items`
          });
          
          // Fallback to sample data if no files found
          logger.warn('No S3 files found, falling back to empty results');
          return {
            tests: [],
            latestStats: {
              expected: 0,
              skipped: 0,
              unexpected: 0,
              flaky: 0,
              duration: 0,
              startTime: new Date().toISOString()
            }
          };
        }
        
        // Process ALL reports in the main folder for completeness
        // Sort files by LastModified date (newest first)
        const jsonFiles = response.Contents
          ?.filter(file => {
            const isJson = file.Key?.endsWith('.json');
            logger.log(`File found: ${file.Key}, isJson: ${isJson}, lastModified: ${file.LastModified?.toISOString()}, size: ${file.Size} bytes`);
            return isJson;
          })
          ?.sort((a, b) => {
            if (!a.LastModified || !b.LastModified) return 0;
            // Sort by LastModified timestamp in descending order (newest first)
            return b.LastModified.getTime() - a.LastModified.getTime();
          }) || [];

        logger.log(`Found ${jsonFiles.length} JSON files out of ${response.Contents.length} total files`);
        
        // Helper function to extract report number from file key
        const extractReportNumber = (fileKey: string | undefined): string => {
          if (!fileKey) return '';
          
          // Extract the number from the key (format might be different for integration tests)
          // Adjust the regex based on your actual key format
          const match = fileKey.match(/\/([^\/]+)\.json$/);
          return match ? match[1] : '';
        };
        
        // Get ALL tests from the LATEST report first
        const latestFile = jsonFiles[0];
        
        if (!latestFile || !latestFile.Key) {
          logger.warn('No JSON integration test reports found or latest file has no key');
          
          // Return empty result if no JSON files found
          return {
            tests: [],
            latestStats: {
              expected: 0,
              skipped: 0,
              unexpected: 0,
              flaky: 0,
              duration: 0,
              startTime: new Date().toISOString()
            }
          };
        }

        logger.log('Processing latest integration test file:', {
          key: latestFile.Key,
          lastModified: latestFile.LastModified?.toISOString(),
          size: latestFile.Size
        });

        // Process all files, starting with the most recent
        for (const file of jsonFiles) {
          if (!file.Key) continue;
          
          try {
            // Process the report file
            const getReportCommand = new GetObjectCommand({
              Bucket: this.bucketName,
              Key: file.Key
            });
            
            const response = await this.executeS3CommandWithRegionHandling<GetObjectCommandOutput>(getReportCommand);
            const content = await response.Body?.transformToString();
            
            if (!content) {
              logger.error(`Failed to read content from file: ${file.Key}`);
              continue; // Try the next file
            }
            
            // Validate and parse the JSON content
            if (!this.isValidJson(content)) {
              logger.error(`Invalid JSON in file: ${file.Key}`);
              continue; // Try the next file
            }
            
            const report = JSON.parse(content) as IntegrationTestReport;
            const reportTime = report.stats?.startTime || file.LastModified?.toISOString() || new Date().toISOString();
            
            // Extract report number from file key
            const reportNumber = extractReportNumber(file.Key);
            
            // Detect if we're in a test environment by looking at the shape of the data
            const isTestEnvironment = false; // Disable test environment detection for now
            
            // Deep log the report structure to debug
            logger.log(`Report structure for ${file.Key}:`, {
              reportTime,
              hasStats: !!report.stats,
              suiteCount: report.suites?.length || 0,
              firstSuiteTitle: report.suites?.[0]?.title || 'No suite title',
              hasNestedSuites: (report.suites?.[0] as any)?.suites !== undefined,
              statsExpected: report.stats?.expected || 0,
              statsUnexpected: report.stats?.unexpected || 0,
              statsSkipped: report.stats?.skipped || 0,
              isTestEnvironment
            });
            
            // Don't skip files without suites in tests for mocked data
            if (!report.suites || !Array.isArray(report.suites)) {
              logger.error(`Report ${file.Key} has no suites array`);
              continue; // Try the next file
            }
            
            // Recursively extract ALL tests from the report
            const extractedTests = this.extractTestsFromSuites(report.suites, reportTime, reportNumber);
            
            // Calculate expected test count from report stats
            const expectedTestCount = report.stats?.expected + report.stats?.unexpected + report.stats?.skipped || 0;
            
            logger.log(`Report summary for ${file.Key}:`, {
              reportFile: file.Key,
              reportTime,
              expectedCount: expectedTestCount,
              extractedCount: extractedTests.length,
              statsDetail: report.stats
            });
            
            // Return the extracted tests and stats from this valid report
            return {
              tests: extractedTests,
              latestStats: report.stats || {
                expected: 0,
                skipped: 0,
                unexpected: 0,
                flaky: 0,
                duration: 0,
                startTime: new Date().toISOString()
              }
            };
          } catch (error) {
            logger.error(`Error processing report file: ${file.Key}`, error);
            // Continue to the next file instead of failing completely
          }
        }
        
        // If we get here, we couldn't process any files successfully
        logger.error('Failed to process any report files successfully');
        return {
          tests: [],
          latestStats: {
            expected: 0,
            skipped: 0,
            unexpected: 0,
            flaky: 0,
            duration: 0,
            startTime: new Date().toISOString()
          }
        };
      } catch (error: unknown) {
        // If S3 access fails, fall back to sample data
        logger.warn('S3 access failed, falling back to empty results', {
          error: error instanceof Error ? error.message : String(error)
        });
        return {
          tests: [],
          latestStats: {
            expected: 0, 
            skipped: 0,
            unexpected: 0,
            flaky: 0,
            duration: 0,
            startTime: new Date().toISOString()
          }
        };
      }
    } catch (error: unknown) {
      logger.error('Error in getIntegrationTestReports:', {
        error: error instanceof Error ? error.message : String(error),
        stackTrace: error instanceof Error ? error.stack : 'No stack trace available',
        bucketName: this.bucketName
      });
      
      // Try to fall back to local sample data
      try {
        return {
          tests: [],
          latestStats: {
            expected: 0,
            skipped: 0,
            unexpected: 0,
            flaky: 0,
            duration: 0,
            startTime: new Date().toISOString()
          }
        };
      } catch (localError) {
        logger.error('Error loading local sample data:', localError);
        throw new AppError('Failed to fetch integration test reports', 500, 'IntegrationTestService', error instanceof Error ? error : undefined);
      }
    }
  }

  async getDetailedIntegrationTestReport(): Promise<DetailedTestReport> {
    try {
      // Load feature ownership data first to ensure it's available
      await this.featureOwnershipService.loadFeatureOwnershipData();
      
      const { tests, latestStats } = await this.getIntegrationTestReports();
      
      logger.log('Received from IntegrationTestService:', {
        testsCount: tests.length,
        stats: latestStats
      });
      
      // If no tests were found, return an empty report
      if (tests.length === 0) {
        logger.warn('No integration tests found, returning empty report');
        return {
          testSuites: [],
          totalTests: 0,
          passedTests: 0,
          failedTests: 0,
          flakyTests: 0,
          skippedTests: 0,
          overallSuccessRate: 0,
          overallStability: 0,
          averageDurationPerTest: 0,
          overallExecutionTime: 0,
          lastRunTime: latestStats.startTime || new Date().toISOString(),
          testDurations: []
        };
      }
      
      // Process and structure the test data for the detailed report
      const testsByName = new Map<string, S3TestReport[]>();
      
      // Group tests by name
      tests.forEach(test => {
        const name = test.name;
        const currentTests = testsByName.get(name) || [];
        currentTests.push(test);
        testsByName.set(name, currentTests);
      });
      
      logger.log('Tests grouped by name:', {
        uniqueTestsCount: testsByName.size
      });
      
      // Calculate pass rates and stability
      const testSuitesMap = new Map<string, {
        name: string;
        tests: {
          name: string;
          passRate: number;
          duration: number;
          skipped: boolean;
          flaky: boolean;
          tags?: string[];
          team?: string;
        }[];
        passRate: number;
        duration: number;
        stability: number;
        isFlaky: boolean;
        tags: string[];
        teams: string[];
      }>();
      
      let totalTests = 0;
      let passedTests = 0;
      let failedTests = 0;
      let skippedTests = 0;
      let flakyTests = 0;
      let totalDuration = 0;
      const testDurations: TestDurationData[] = [];
      const allTeams = new Set<string>();
      
      testsByName.forEach((testList, name) => {
        totalTests += 1;
        
        // Get the most recent test for this name
        const latestTest = testList[0];
        const suite = latestTest.suite || 'Unknown Suite';
        
        // Calculate test metrics
        const testRuns = testList.length;
        const passedRuns = testList.filter(t => t.status === 'passed').length;
        const failedRuns = testList.filter(t => t.status === 'failed').length;
        const passRate = testRuns > 0 ? passedRuns / testRuns : 0;
        // A test is flaky if it has both passed and failed runs (mixed results)
        const isFlaky = passedRuns > 0 && failedRuns > 0;
        
        // Debug logging for pass rate calculation
        logger.log(`Pass rate calculation for "${name}":`, {
          testRuns,
          passedRuns,
          failedRuns,
          passRate,
          isFlaky,
          latestTestStatus: latestTest.status
        });
        
        if (latestTest.status === 'passed') {
          passedTests += 1;
        } else if (latestTest.status === 'skipped') {
          skippedTests += 1;
        } else {
          failedTests += 1;
        }
        
        if (isFlaky) {
          flakyTests += 1;
        }
        
        totalDuration += latestTest.duration;
        
        // Add to test suites
        const testData = this.convertToTestData(latestTest, isFlaky, passRate);
        
        // Add team to all teams set
        if (testData.team) {
          allTeams.add(testData.team);
        }
        
        // Add to test durations
        testDurations.push({
          name: latestTest.name,
          duration: latestTest.duration,
          status: latestTest.status === 'passed' ? 'PASSED' : 
                  latestTest.status === 'skipped' ? 'SKIPPED' : 'FAILED',
          tags: latestTest.tags || [],
          team: testData.team
        });
        
        if (!testSuitesMap.has(suite)) {
          testSuitesMap.set(suite, {
            name: suite,
            tests: [],
            passRate: 0,
            duration: 0,
            stability: 0,
            isFlaky: false,
            tags: [],
            teams: []
          });
        }
        
        const suiteData = testSuitesMap.get(suite)!;
        suiteData.tests.push(testData);
        suiteData.duration += latestTest.duration;
        
        // Collect all unique tags from tests
        if (testData.tags) {
          testData.tags.forEach((tag: string) => {
            if (!suiteData.tags.includes(tag)) {
              suiteData.tags.push(tag);
            }
          });
        }
        
        // Add team to suite teams if not already present
        if (testData.team && !suiteData.teams.includes(testData.team)) {
          suiteData.teams.push(testData.team);
        }
      });
      
      logger.log('Test stats computed:', {
        totalTests,
        passedTests,
        failedTests,
        skippedTests,
        flakyTests,
        totalDuration,
        uniqueSuites: testSuitesMap.size
      });

      // Log sample test data to verify team mapping
      testSuitesMap.forEach((suiteData, suiteName) => {
        logger.log(`Suite "${suiteName}" sample test data:`, {
          testsCount: suiteData.tests.length,
          sampleTest: suiteData.tests[0] ? {
            name: suiteData.tests[0].name,
            tags: suiteData.tests[0].tags,
            team: suiteData.tests[0].team,
            hasTeamProperty: 'team' in suiteData.tests[0]
          } : 'No tests',
          teams: suiteData.teams
        });
      });
      

      
      // Calculate suite metrics
      const testSuites: TestSuite[] = [];
      testSuitesMap.forEach(suiteData => {
        const totalSuiteTests = suiteData.tests.length;
        const sumPassRates = suiteData.tests.reduce((sum, t) => sum + t.passRate, 0);
        const flakyTestsInSuite = suiteData.tests.filter(t => t.flaky).length;
        
        suiteData.passRate = totalSuiteTests > 0 ? sumPassRates / totalSuiteTests : 0;
        suiteData.isFlaky = flakyTestsInSuite > 0;
        suiteData.stability = totalSuiteTests > 0 ? (totalSuiteTests - flakyTestsInSuite) / totalSuiteTests : 0;
        
        testSuites.push(suiteData);
      });
      
      // Calculate overall metrics using the same method as testService
      const { overallSuccessRate, overallStability, averageDurationPerTest } = this.calculateOverallMetrics(testSuites);
      
      const detailedReport: DetailedTestReport = {
        testSuites,
        totalTests,
        passedTests,
        failedTests,
        flakyTests,
        skippedTests,
        overallSuccessRate,
        overallStability,
        averageDurationPerTest,
        overallExecutionTime: totalDuration / 1000,
        lastRunTime: latestStats.startTime || new Date().toISOString(),
        testDurations,
        teams: Array.from(allTeams)
      };
      
      logger.log('Generated detailed integration test report:', {
        testSuitesCount: testSuites.length,
        totalTests,
        overallSuccessRate,
        lastRunTime: detailedReport.lastRunTime
      });
      
      return detailedReport;
    } catch (error) {
      logger.error('Error in getDetailedIntegrationTestReport:', error);
      // Return an empty report structure if there's an error
      return {
        testSuites: [],
        totalTests: 0,
        passedTests: 0,
        failedTests: 0,
        flakyTests: 0,
        skippedTests: 0,
        overallSuccessRate: 0,
        overallStability: 0,
        averageDurationPerTest: 0,
        overallExecutionTime: 0,
        lastRunTime: new Date().toISOString(),
        testDurations: []
      };
    }
  }

  private extractTestsFromSuites(suites: any[], runTimestamp: string, reportNumber: string = ''): S3TestReport[] {
    const extractedTests: S3TestReport[] = [];
    
    logger.log('Extracting tests from suites:', {
      suitesCount: suites.length,
      timestamp: runTimestamp
    });
    
    // Recursive function to handle deeply nested suites
    const processSuite = (suite: any, parentPath: string = '') => {
      // Generate the suite name, preserving the full path
      const suiteName = suite.file 
        ? (parentPath ? `${parentPath} > ${suite.file}` : suite.file) 
        : (suite.title 
            ? (parentPath ? `${parentPath} > ${suite.title}` : suite.title) 
            : parentPath || 'Unnamed Suite');
      
      // Collect all tags from the suite hierarchy
      const suiteTags: string[] = [];
      
      // Add tags from suite.tags array if it exists
      if (suite.tags && Array.isArray(suite.tags)) {
        suite.tags.forEach((tag: string) => {
          if (!suiteTags.includes(tag)) {
            suiteTags.push(tag);
          }
        });
      }
      
      logger.log(`Processing suite: ${suiteName}`, {
        hasSpecs: !!suite.specs && Array.isArray(suite.specs),
        specsCount: suite.specs?.length || 0,
        hasNestedSuites: !!suite.suites && Array.isArray(suite.suites),
        nestedSuitesCount: suite.suites?.length || 0,
        suiteTags
      });
      
      // Process specs in this suite if they exist
      if (suite.specs && Array.isArray(suite.specs)) {
        this.processSpecs(suite.specs, suiteName, runTimestamp, extractedTests, suiteTags, reportNumber);
      }
      
      // Process nested suites recursively
      if (suite.suites && Array.isArray(suite.suites)) {
        suite.suites.forEach((nestedSuite: any) => {
          // Combine parent suite tags with nested suite tags
          if (nestedSuite.tags && Array.isArray(nestedSuite.tags)) {
            nestedSuite.tags = [...suiteTags, ...nestedSuite.tags];
          } else {
            nestedSuite.tags = [...suiteTags];
          }
          processSuite(nestedSuite, suiteName);
        });
      }
    };
    
    // Process each root suite
    suites.forEach(suite => {
      processSuite(suite);
    });
    
    logger.log('Extraction completed:', {
      extractedTestsCount: extractedTests.length,
      uniqueSuites: [...new Set(extractedTests.map(t => t.suite))].length,
      uniqueTests: new Set(extractedTests.map(t => t.id)).size,
      allTags: [...new Set(extractedTests.flatMap(t => t.tags || []))],
      testsByStatus: {
        passed: extractedTests.filter(t => t.status === 'passed').length,
        failed: extractedTests.filter(t => t.status === 'failed').length,
        skipped: extractedTests.filter(t => t.status === 'skipped').length
      }
    });
    
    return extractedTests;
  }
  
  private processSpecs(specs: any[], suiteTitle: string, runTimestamp: string, extractedTests: S3TestReport[], suiteTags: string[], reportNumber: string = '') {
    specs.forEach((spec, specIndex) => {
      if (!spec) {
        logger.warn(`Spec at index ${specIndex} in suite "${suiteTitle}" is undefined`);
        return;
      }
      
      if (!Array.isArray(spec.tests)) {
        logger.warn(`Spec at index ${specIndex} in suite "${suiteTitle}" has no tests array`);
        return;
      }
      
      // Extract and combine all tags
      const allTags = [...suiteTags];
      
      // Add tags from spec.tags array if it exists
      if (spec.tags && Array.isArray(spec.tags)) {
        spec.tags.forEach((tag: string) => {
          if (!allTags.includes(tag)) {
            allTags.push(tag);
          }
        });
      }
      
      // Extract tags from spec title if they're embedded in format @tag
      const titleString = spec.title || '';
      const tagMatches = titleString.match(/@[a-zA-Z0-9-_]+/g);
      if (tagMatches) {
        tagMatches.forEach((tag: string) => {
          // Remove the @ prefix
          const cleanTag = tag.substring(1);
          if (cleanTag && !allTags.includes(cleanTag)) {
            allTags.push(cleanTag);
          }
        });
      }
      
      logger.log(`Processing spec: ${spec.title || 'Unnamed Spec'} in suite ${suiteTitle}`, {
        testsCount: spec.tests.length,
        tags: allTags,
        specTitle: spec.title
      });
      
      // Process each test in this spec
      spec.tests.forEach((test: any, testIndex: number) => {
        if (!test) {
          logger.warn(`Test at index ${testIndex} in spec "${spec.title}" is null or undefined`);
          return;
        }
        
        // For better naming of tests, use test.title if available, otherwise use a generic name
        // Extract the actual test description if it starts with "Test X in"
        let testName = test.title || `Test ${testIndex} in ${spec.title || 'Unnamed Spec'}`;
        
        // If test title starts with "Test X in", extract just the description part
        if (testName.match(/^Test \d+ in /)) {
          testName = testName.replace(/^Test \d+ in /, '');
        }
        
        // Generate a unique ID for the test that includes the full path
        const testId = `${suiteTitle}-${spec.title || 'unnamed'}-${testName}`;
        
        // Determine test status
        const status = this.determineTestStatus(test);
        
        // Calculate test duration from results if available
        let duration = 0;
        if (test.results && Array.isArray(test.results)) {
          duration = test.results.reduce((sum: number, result: any) => {
            return sum + (result.duration || 0);
          }, 0);
        }
        
        // Create test report with full path information
        const s3Test: S3TestReport = {
          id: testId,
          name: testName,
          fullName: `${suiteTitle}/${spec.title || 'unnamed'}/${testName}`,
          file: spec.file || suiteTitle,
          status: status,
          duration: duration,
          suite: suiteTitle,
          timestamp: runTimestamp,
          tags: allTags,
          reportNumber: reportNumber
        };
        
        // Add error information if the test failed
        if (status === 'failed' && test.error) {
          s3Test.error = {
            message: test.error.message || 'Unknown error',
            stack: test.error.stack || 'No stack trace'
          };
        }
        
        extractedTests.push(s3Test);
        
        logger.log(`Extracted test: ${testName}`, {
          id: testId,
          suite: suiteTitle,
          status,
          duration,
          tags: allTags.length
        });
      });
    });
  }
  
  private determineTestStatus(test: any): 'passed' | 'failed' | 'skipped' {
    if (!test || !test.results || test.results.length === 0) {
      logger.warn('Test has no results, defaulting to "failed"');
      return 'failed';
    }
    
    // For Playwright reports, check the expectedStatus field
    if (test.expectedStatus) {
      return this.mapTestStatus(test.expectedStatus);
    }
    
    // Fall back to checking results
    const allResults = test.results || [];
    
    // If any result is failed, the test is failed
    if (allResults.some((r: any) => r.status === 'failed' || r.status === 'timedOut')) {
      return 'failed';
    }
    
    // If all results are skipped, the test is skipped
    if (allResults.length > 0 && allResults.every((r: any) => r.status === 'skipped')) {
      return 'skipped';
    }
    
    // Otherwise, it passed
    return 'passed';
  }
  
  private mapTestStatus(status: string): 'passed' | 'failed' | 'skipped' {
    if (!status) {
      logger.warn('Test status is undefined or empty, defaulting to "failed"');
      return 'failed';
    }
    
    switch (status.toLowerCase()) {
      case 'passed':
      case 'expected':
        return 'passed';
      case 'failed':
      case 'unexpected':
      case 'timedout':
        return 'failed';
      case 'skipped':
        return 'skipped';
      default:
        logger.warn(`Unknown test status: "${status}", defaulting to "failed"`);
        return 'failed';
    }
  }

  // Helper method to validate JSON
  private isValidJson(str: string): boolean {
    try {
      JSON.parse(str);
      return true;
    } catch (e) {
      return false;
    }
  }

  private calculateOverallMetrics(testSuites: TestSuite[]): { 
    overallSuccessRate: number; 
    overallStability: number;
    averageDurationPerTest: number;
  } {
    const allTests = testSuites.flatMap(suite => suite.tests);
    const nonSkippedTests = allTests.filter(test => !test.skipped);
    
    if (nonSkippedTests.length === 0) {
      return { 
        overallSuccessRate: 1, 
        overallStability: 1,
        averageDurationPerTest: 0 
      };
    }

    // Calculate overall success rate based on pass rates (using the same logic as testService)
    const overallSuccessRate = nonSkippedTests.reduce((sum, test) => sum + test.passRate, 0) / nonSkippedTests.length;

    // Calculate overall stability based on flaky tests in the current run
    const flakyTestsInCurrentRun = testSuites.reduce((count, suite) => {
      return count + suite.tests.filter(test => test.flaky).length;
    }, 0);
    
    // Calculate stability as percentage of non-flaky tests (matching testService logic)
    const overallStability = nonSkippedTests.length > 0 ? 
      ((nonSkippedTests.length - flakyTestsInCurrentRun) / nonSkippedTests.length) : 1;

    // Calculate average duration per test
    const totalDuration = nonSkippedTests.reduce((sum, test) => sum + test.duration, 0);
    const averageDurationPerTest = nonSkippedTests.length > 0 ? 
      totalDuration / nonSkippedTests.length : 0;

    logger.log('Calculated overall metrics:', {
      totalTests: allTests.length,
      nonSkippedTests: nonSkippedTests.length,
      flakyTests: flakyTestsInCurrentRun,
      overallSuccessRate,
      overallStability,
      averageDurationPerTest
    });

    return { 
      overallSuccessRate, 
      overallStability: overallStability * 100,
      averageDurationPerTest 
    };
  }

  // Add a helper method to execute S3 commands with region handling
  private async executeS3CommandWithRegionHandling<T>(command: any): Promise<T> {
    return AwsS3Helper.executeS3CommandWithRegionHandling(this.s3Client, command);
  }

  private convertToTestData(test: S3TestReport, isFlaky: boolean, testPassRate?: number): TestData {
    let passRate = 0;
    let flaky = false;

    if (test.status === 'skipped') {
      passRate = 0;
      flaky = false;
    } else {
      // Use historical pass rate if available, otherwise use current status
      // testPassRate is already in decimal format (0.0 to 1.0), convert to percentage
      passRate = testPassRate ? testPassRate * 100 : (test.status === 'passed' ? 100 : 0);
      // Use the isFlaky parameter passed from the calling method
      flaky = isFlaky;
    }
    
    // Debug logging for test data conversion
    logger.log(`Converting test data for "${test.name}":`, {
      originalStatus: test.status,
      testPassRate,
      calculatedPassRate: passRate,
      isFlaky,
      flaky
    });

    // Get team ownership info based on tags
    let team: string | undefined;
    if (test.tags && test.tags.length > 0) {
      for (const tag of test.tags) {
        team = this.featureOwnershipService.getTeamByFeatureId(tag);
        if (team) break;
      }
    }

    const testData = {
      name: test.name,
      passRate,
      duration: test.duration || 0,
      skipped: test.status === 'skipped',
      flaky,
      tags: Array.from(new Set(test.tags || [])),
      team: team || (test.tags && test.tags.length > 0 ? 'Unassigned' : undefined) // Show 'Unassigned' when tags exist but no team found
    };

    logger.log(`Converted test data for "${test.name}":`, {
      tags: test.tags || [],
      team,
      hasTeamProperty: 'team' in testData
    });

    return testData;
  }


} 