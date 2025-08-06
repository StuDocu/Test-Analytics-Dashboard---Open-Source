import { FeatureOwnershipService } from './featureOwnershipService';
import { getAllFeatureCodes } from '../utils/featureCodeExtractor';
import { logger } from '../utils/logger';
import { S3Client, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3';
import { AwsS3Helper } from '../utils/awsS3Helper';

export interface UnitTestResult {
  fullName: string;
  title: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  featureCode?: string;
  team?: string;
}

// Raw Jest test result interface (for parsing from S3)
interface RawJestTestResult {
  fullName: string;
  title: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  ancestorTitles: string[];
}

export interface UnitTestReport {
  numFailedTestSuites: number;
  numFailedTests: number;
  numPassedTestSuites: number;
  numPassedTests: number;
  numPendingTestSuites: number;
  numPendingTests: number;
  numRuntimeErrorTestSuites: number;
  numTodoTests: number;
  numTotalTestSuites: number;
  numTotalTests: number;
  startTime: number;
  success: boolean;
  testResults: Array<{
    assertionResults: RawJestTestResult[];
  }>;
}

export interface UnitTestStats {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  totalDuration: number;
  startTime: string;
  success: boolean;
}

export interface ProcessedUnitTestReport {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  totalDuration: number;
  successRate: number;
  overallStability: number;
  averageDurationPerTest: number;
  lastRunTime: string;
  flakyTests: number;
  testSuites: Array<{
    name: string;
    tests: UnitTestResult[];
    passRate: number;
    duration: number;
    stability: number;
    isFlaky: boolean;
    tags: string[];
    teams: string[];
  }>;
  testsByTeam: Map<string, {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
    duration: number;
    tests: UnitTestResult[];
  }>;
  testsWithoutTeam: UnitTestResult[];
  featureCodeMapping: Map<string, string>; // featureCode -> team
  teams: string[];
}

export class UnitTestService {
  private readonly featureOwnershipService: FeatureOwnershipService;
  private s3Client: S3Client; // Remove readonly to allow reassignment
  private readonly bucketName: string;
  private featureOwnershipLoaded: boolean = false;

  constructor() {
    this.featureOwnershipService = new FeatureOwnershipService();
    
    this.bucketName = process.env.AWS_UNIT_TESTS_BUCKET_NAME ?? 'dev.studocu.playwright-output';
    
    // Use the common AWS S3 helper to create the S3 client
    this.s3Client = AwsS3Helper.createS3Client({
      bucketName: this.bucketName,
      serviceName: 'UnitTestService'
    });
  }

  private async preloadFeatureOwnership(): Promise<void> {
    try {
      await this.featureOwnershipService.loadFeatureOwnershipData();
      this.featureOwnershipLoaded = true;
      logger.log('Feature ownership data preloaded for UnitTestService');
    } catch (error) {
      logger.error('Failed to preload feature ownership data for UnitTestService:', error);
    }
  }

  async getUnitTestReports(): Promise<{ reports: UnitTestReport[], latestStats: UnitTestStats }> {
    try {
      logger.log('Fetching unit test reports from S3...');
      
      // Log AWS configuration for debugging
      logger.log('AWS Configuration for UnitTestService:', {
        bucketName: this.bucketName,
        region: process.env.AWS_REGION,
        useIamRole: process.env.AWS_USE_IAM_ROLE,
        hasAccessKey: !!process.env.AWS_ACCESS_KEY_ID,
        hasSecretKey: !!process.env.AWS_SECRET_ACCESS_KEY,
        hasSessionToken: !!process.env.AWS_SESSION_TOKEN
      });
      
      // Try different possible paths for unit test reports
      const possiblePaths = [
        'dev.studocu.playwright-output/studocu-frontend-sonar/main/',
        'dev.studocu.playwright-output/studocu-frontend-sonar/',
        'dev.studocu.playwright-output/',
        'studocu-frontend-sonar/main/',
        'studocu-frontend-sonar/',
        'main/'
      ];

      let listResponse: any = null;
      let usedPrefix = '';
      let lastError: any = null;

      // Try each path until we find files
      for (const prefix of possiblePaths) {
        logger.log(`Trying S3 path: ${prefix}`);
        
        const listCommand = new ListObjectsV2Command({
          Bucket: this.bucketName,
          Prefix: prefix
        });

        try {
          listResponse = await this.executeS3CommandWithRegionHandling(listCommand);
          
          if (listResponse.Contents && listResponse.Contents.length > 0) {
            usedPrefix = prefix;
            logger.log(`Found files in path: ${prefix}`);
            
            // If we found the main directory with numbered folders, look inside them
            if (prefix.endsWith('main/')) {
              logger.log('Found main directory, looking inside numbered folders...');
              
              // Get the numbered folders
              const numberedFolders = listResponse.Contents
                .filter((obj: any) => obj.Key && obj.Key.match(/\/\d+\/$/))
                .sort((a: any, b: any) => (b.LastModified?.getTime() || 0) - (a.LastModified?.getTime() || 0));
              
              if (numberedFolders.length > 0) {
                // Try the most recent numbered folder
                const latestFolder = numberedFolders[0];
                const folderKey = latestFolder.Key;
                logger.log(`Looking inside latest folder: ${folderKey}`);
                
                const folderListCommand = new ListObjectsV2Command({
                  Bucket: this.bucketName,
                  Prefix: folderKey
                });
                
                const folderResponse = await this.executeS3CommandWithRegionHandling(folderListCommand) as any;
                
                if (folderResponse.Contents && folderResponse.Contents.length > 0) {
                  // Use the folder contents instead
                  listResponse = folderResponse;
                  usedPrefix = folderKey;
                  logger.log(`Found files inside folder: ${folderKey}`);
                  break;
                }
              }
            }
            break;
          }
        } catch (error) {
          lastError = error;
          logger.warn(`Failed to list objects in path: ${prefix}`, {
            error: error instanceof Error ? error.message : String(error),
            code: (error as any)?.$metadata?.httpStatusCode,
            requestId: (error as any)?.$metadata?.requestId
          });
        }
      }

      if (!listResponse) {
        // Provide more detailed error information
        const errorDetails = {
          bucketName: this.bucketName,
          region: process.env.AWS_REGION,
          useIamRole: process.env.AWS_USE_IAM_ROLE,
          triedPaths: possiblePaths,
          lastError: lastError ? {
            message: lastError instanceof Error ? lastError.message : String(lastError),
            code: (lastError as any)?.$metadata?.httpStatusCode,
            requestId: (lastError as any)?.$metadata?.requestId
          } : null
        };
        
        logger.error('Failed to connect to S3 or no valid path found', errorDetails);
        
        // Check if it's a credentials/permission issue
        if (lastError && lastError.message) {
          if (lastError.message.includes('Access Denied') || lastError.message.includes('Forbidden')) {
            throw new Error(`S3 Access Denied: Check IAM permissions for bucket ${this.bucketName}`);
          } else if (lastError.message.includes('NoSuchBucket')) {
            throw new Error(`S3 Bucket not found: ${this.bucketName} in region ${process.env.AWS_REGION}`);
          } else if (lastError.message.includes('InvalidAccessKeyId') || lastError.message.includes('SignatureDoesNotMatch')) {
            throw new Error('S3 Authentication failed: Check AWS credentials configuration');
          }
        }
        
        throw new Error(`Failed to connect to S3: ${lastError ? lastError.message : 'No valid path found'}`);
      }
      
      logger.log('S3 listing response:', {
        bucketName: this.bucketName,
        prefix: 'dev.studocu.playwright-output/studocu-frontend-sonar/main/',
        totalObjects: listResponse.Contents?.length || 0,
        objects: listResponse.Contents?.map((obj: any) => ({
          key: obj.Key,
          size: obj.Size,
          lastModified: obj.LastModified
        })) || []
      });
      
      if (!listResponse.Contents || listResponse.Contents.length === 0) {
        logger.warn('No unit test reports found in S3');
        return { reports: [], latestStats: this.getEmptyStats() };
      }

      // Filter for Jest report files (typically test-results.json or similar)
      const reportFiles = listResponse.Contents
        .filter((obj: any) => obj.Key && obj.Key.endsWith('.json'))
        .sort((a: any, b: any) => (b.LastModified?.getTime() || 0) - (a.LastModified?.getTime() || 0));

      logger.log('Filtered JSON report files:', {
        totalFiles: reportFiles.length,
        files: reportFiles.map((obj: any) => ({
          key: obj.Key,
          size: obj.Size,
          lastModified: obj.LastModified
        }))
      });

      if (reportFiles.length === 0) {
        logger.warn('No JSON report files found in unit test directory');
        return { reports: [], latestStats: this.getEmptyStats() };
      }

      logger.log(`Found ${reportFiles.length} unit test report files`);

      // Fetch and parse the latest report
      const latestReportFile = reportFiles[0];
      if (!latestReportFile.Key) {
        throw new Error('Latest report file has no key');
      }

      const getCommand = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: latestReportFile.Key
      });

      const getResponse = await this.executeS3CommandWithRegionHandling(getCommand) as any;
      
      if (!getResponse.Body) {
        throw new Error('No body in S3 response');
      }

      const reportContent = await getResponse.Body.transformToString();
      const report: UnitTestReport = JSON.parse(reportContent);

      // Calculate stats from the report
      const stats: UnitTestStats = {
        totalTests: report.numTotalTests,
        passedTests: report.numPassedTests,
        failedTests: report.numFailedTests,
        skippedTests: report.numPendingTests + report.numTodoTests,
        totalDuration: 0, // Will be calculated from individual tests
        startTime: this.parseStartTime(report.startTime),
        success: report.success
      };

      // Calculate total duration from individual tests
      for (const testSuite of report.testResults) {
        for (const test of testSuite.assertionResults) {
          stats.totalDuration += test.duration;
        }
      }

      logger.log('Successfully fetched unit test report:', {
        totalTests: stats.totalTests,
        passedTests: stats.passedTests,
        failedTests: stats.failedTests,
        skippedTests: stats.skippedTests,
        totalDuration: stats.totalDuration,
        success: stats.success
      });

      return { reports: [report], latestStats: stats };
    } catch (error) {
      logger.error('Error fetching unit test reports from S3:', error);
      throw error;
    }
  }

  async processUnitTestReport(report?: UnitTestReport): Promise<ProcessedUnitTestReport> {
    // Ensure feature ownership data is loaded
    if (!this.featureOwnershipLoaded) {
      await this.preloadFeatureOwnership();
    }

    // If no report provided, fetch from S3
    let unitTestReport: UnitTestReport;
    if (!report) {
      const { reports } = await this.getUnitTestReports();
      if (reports.length === 0) {
        throw new Error('No unit test reports available');
      }
      unitTestReport = reports[0];
    } else {
      unitTestReport = report;
    }

    // Group tests by suite for analysis
    const suiteMap = new Map<string, UnitTestResult[]>();
    const allTeams = new Set<string>();
    const featureCodeMapping = new Map<string, string>();

    // Process all test results and group by suite
    for (const testSuite of unitTestReport.testResults) {
      for (const rawTest of testSuite.assertionResults) {
        const suiteName = rawTest.ancestorTitles.join(' > ');
        
        // Transform raw Jest test result to simplified UnitTestResult
        const test: UnitTestResult = {
          fullName: rawTest.fullName,
          title: rawTest.title,
          status: rawTest.status,
          duration: rawTest.duration
        };

        // Extract feature code from test name and determine team ownership
        const extractedCodes = getAllFeatureCodes(test.title, test.fullName, suiteName);
        const featureCode = extractedCodes.length > 0 ? extractedCodes[0] : undefined;



        if (featureCode) {
          test.featureCode = featureCode;
          const team = this.featureOwnershipService.getTeamByFeatureId(featureCode);
          

          
          if (team) {
            test.team = team;
            featureCodeMapping.set(featureCode, team);
            allTeams.add(team);
          } else {
            // Show 'Unassigned' when feature code exists but no team found (consistent with other services)
            test.team = 'Unassigned';
            allTeams.add('Unassigned');
          }
        }
        
        if (!suiteMap.has(suiteName)) {
          suiteMap.set(suiteName, []);
        }
        suiteMap.get(suiteName)!.push(test);
      }
    }


    // Process each suite for stability and flakiness analysis
    const testSuites = Array.from(suiteMap.entries()).map(([suiteName, suiteTests]) => {
      const suiteTeams = new Set<string>();
      const suiteTags = new Set<string>();
      let suiteDuration = 0;
      let passedCount = 0;
      let failedCount = 0;
      let skippedCount = 0;

      // Calculate suite statistics
      for (const test of suiteTests) {
        suiteDuration += test.duration;
        
        if (test.team) {
          suiteTeams.add(test.team);
        }

        if (test.featureCode) {
          suiteTags.add(test.featureCode);
        }

        switch (test.status) {
          case 'passed':
            passedCount++;
            break;
          case 'failed':
            failedCount++;
            break;
          case 'skipped':
            skippedCount++;
            break;
        }
      }

      const totalSuiteTests = suiteTests.length;
      const passRate = totalSuiteTests > 0 ? (passedCount / totalSuiteTests) * 100 : 0;
      
      // For unit tests, we'll consider a suite flaky if it has both passed and failed tests
      // (since we don't have historical data like in E2E tests)
      const isFlaky = passedCount > 0 && failedCount > 0;
      
      // Stability is based on pass rate
      const stability = passRate;

      return {
        name: suiteName,
        tests: suiteTests,
        passRate,
        duration: suiteDuration,
        stability,
        isFlaky,
        tags: Array.from(suiteTags),
        teams: Array.from(suiteTeams)
      };
    });

    // Calculate overall statistics
    const totalTests = unitTestReport.numTotalTests;
    const passedTests = unitTestReport.numPassedTests;
    const failedTests = unitTestReport.numFailedTests;
    const skippedTests = unitTestReport.numPendingTests + unitTestReport.numTodoTests;
    const totalDuration = testSuites.reduce((sum, suite) => sum + suite.duration, 0);
    const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;
    const averageDurationPerTest = totalTests > 0 ? totalDuration / totalTests : 0;
    const lastRunTime = this.parseStartTime(unitTestReport.startTime);

    // Calculate overall stability (average of suite stabilities)
    const overallStability = testSuites.length > 0 
      ? testSuites.reduce((sum, suite) => sum + suite.stability, 0) / testSuites.length 
      : 100;

    // Count flaky tests (tests in flaky suites)
    const flakyTests = testSuites
      .filter(suite => suite.isFlaky)
      .reduce((count, suite) => count + suite.tests.length, 0);

    // Group tests by team
    const testsByTeam = new Map<string, {
      total: number;
      passed: number;
      failed: number;
      skipped: number;
      duration: number;
      tests: UnitTestResult[];
    }>();

    const testsWithoutTeam: UnitTestResult[] = [];

    // Process all tests for team grouping using the processed tests from suites
    for (const suite of testSuites) {
      for (const test of suite.tests) {
        if (test.team) {
          if (!testsByTeam.has(test.team)) {
            testsByTeam.set(test.team, {
              total: 0,
              passed: 0,
              failed: 0,
              skipped: 0,
              duration: 0,
              tests: []
            });
          }

          const teamStats = testsByTeam.get(test.team)!;
          teamStats.total++;
          teamStats.duration += test.duration;
          teamStats.tests.push(test);

          switch (test.status) {
            case 'passed':
              teamStats.passed++;
              break;
            case 'failed':
              teamStats.failed++;
              break;
            case 'skipped':
              teamStats.skipped++;
              break;
          }
        } else {
          testsWithoutTeam.push(test);
        }
      }
    }

    return {
      totalTests,
      passedTests,
      failedTests,
      skippedTests,
      totalDuration,
      successRate,
      overallStability,
      averageDurationPerTest,
      lastRunTime,
      flakyTests,
      testSuites,
      testsByTeam,
      testsWithoutTeam,
      featureCodeMapping,
      teams: Array.from(allTeams)
    };
  }

  async getTeamByFeatureCode(featureCode: string): Promise<string | undefined> {
    if (!this.featureOwnershipLoaded) {
      await this.preloadFeatureOwnership();
    }
    const team = this.featureOwnershipService.getTeamByFeatureId(featureCode);
    // Return 'Unassigned' when feature code exists but no team found (consistent with other services)
    return team || 'Unassigned';
  }

  async getAllFeatureOwnership(): Promise<Array<{ featureId: string; team: string }>> {
    if (!this.featureOwnershipLoaded) {
      await this.preloadFeatureOwnership();
    }
    return this.featureOwnershipService.loadFeatureOwnershipData();
  }

  private getEmptyStats(): UnitTestStats {
    return {
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 0,
      totalDuration: 0,
      startTime: new Date().toISOString(),
      success: true
    };
  }

  private parseStartTime(startTime: number | string | undefined): string {
    try {
      if (!startTime) {
        return new Date().toISOString();
      }
      
      // If it's a number (timestamp), convert to milliseconds if needed
      if (typeof startTime === 'number') {
        // Check if it's in seconds (10 digits) or milliseconds (13 digits)
        const timestamp = startTime.toString().length === 10 ? startTime * 1000 : startTime;
        const date = new Date(timestamp);
        
        if (isNaN(date.getTime())) {
          logger.warn('Invalid timestamp value:', startTime);
          return new Date().toISOString();
        }
        
        return date.toISOString();
      }
      
      // If it's a string, try to parse it
      if (typeof startTime === 'string') {
        const date = new Date(startTime);
        
        if (isNaN(date.getTime())) {
          logger.warn('Invalid date string:', startTime);
          return new Date().toISOString();
        }
        
        return date.toISOString();
      }
      
      return new Date().toISOString();
    } catch (error) {
      logger.error('Error parsing startTime:', error);
      return new Date().toISOString();
    }
  }

  // Add a helper method to execute S3 commands with region handling
  private async executeS3CommandWithRegionHandling<T>(command: any): Promise<T> {
    return AwsS3Helper.executeS3CommandWithRegionHandling(this.s3Client, command);
  }
} 