import { S3Client, ListObjectsV2Command, GetObjectCommand, ListObjectsV2CommandOutput, GetObjectCommandOutput } from '@aws-sdk/client-s3';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';
import { AwsS3Helper } from '../utils/awsS3Helper';
import { S3TestReport } from '../types';

interface BranchStats {
  expected: number;
  skipped: number;
  unexpected: number;
  flaky: number;
  duration: number;
  startTime?: string;
}

interface PlaywrightSpec {
  title: string;
  ok: boolean;
  tags: string[];
  tests: Array<{
    status: string;
    results: Array<{
      duration: number;
    }>;
  }>;
}

interface PlaywrightSuite {
  title: string;
  specs: PlaywrightSpec[];
}

export class S3Service {
  private s3Client: S3Client;
  private readonly bucketName: string;
  
  constructor() {
    this.bucketName = process.env.AWS_PLAYWRIGHT_BUCKET_NAME ?? '';
    
    // Use the common AWS S3 helper to create the S3 client
    this.s3Client = AwsS3Helper.createS3Client({
      bucketName: this.bucketName,
      serviceName: 'S3Service'
    });
  }


  async getTestReports(): Promise<{ tests: S3TestReport[], latestStats: BranchStats }> {
    try {
      // First try with a larger page size
      const command = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: 'master/',
        MaxKeys: 10000  // Increased from 1000 to get more files
      });

      let response = await this.executeS3CommandWithRegionHandling<ListObjectsV2CommandOutput>(command);
      let allFiles = response.Contents || [];
      
      // If there are more files, keep fetching
      while (response.IsTruncated) {
        const nextCommand = new ListObjectsV2Command({
          Bucket: this.bucketName,
          Prefix: 'master/',
          MaxKeys: 10000,
          ContinuationToken: response.NextContinuationToken
        });
        response = await this.executeS3CommandWithRegionHandling<ListObjectsV2CommandOutput>(nextCommand);
        if (response.Contents) {
          allFiles = [...allFiles, ...response.Contents];
        }
      }

      if (allFiles.length === 0) {
        throw new AppError('No test reports found', 404, 'S3Service.getTestReports');
      }

      logger.log('Total files found:', allFiles.length);

      // Filter and sort files
      const jsonFiles = allFiles
        .filter((file: { Key?: string, LastModified?: Date }) => {
          const isJson = file.Key?.endsWith('.json');
          
          // Log all JSON files with their report numbers
          if (isJson) {
            const reportNumber = file.Key?.match(/\/(\d+)\.json$/)?.[1] || 'unknown';
            logger.log('Found JSON file:', {
              key: file.Key,
              reportNumber,
              lastModified: file.LastModified?.toISOString()
            });
          }
          
          return isJson;
        })
        .sort((a: { Key?: string, LastModified?: Date }, b: { Key?: string, LastModified?: Date }) => {
          // First, try to sort by report numbers
          const getReportNumber = (key: string | undefined) => {
            if (!key) return 0;
            const match = key.match(/\/(\d+)\.json$/);
            return match ? parseInt(match[1], 10) : 0;
          };
          
          const aNum = getReportNumber(a.Key);
          const bNum = getReportNumber(b.Key);
          
          // Log comparison
          logger.log('Comparing report numbers:', {
            aKey: a.Key,
            bKey: b.Key,
            aNum,
            bNum
          });
          
          // If both have valid report numbers, use them
          if (aNum > 0 && bNum > 0) {
            return bNum - aNum; // Descending order
          }
          
          // Fall back to LastModified dates if report numbers aren't reliable
          const aTime = a.LastModified?.getTime() || 0;
          const bTime = b.LastModified?.getTime() || 0;
          return bTime - aTime; // Descending order
        });

      // Log all sorted files
      logger.log('All sorted files:', jsonFiles.map(file => ({
        key: file.Key,
        reportNumber: file.Key?.match(/\/(\d+)\.json$/)?.[1] || 'unknown',
        lastModified: file.LastModified?.toISOString()
      })));

      if (jsonFiles.length === 0) {
        throw new AppError('No JSON test reports found', 404, 'S3Service.getTestReports');
      }

      // Log the top 20 files by report number
      logger.log('Top 20 files by report number:', 
        jsonFiles.slice(0, 20).map(file => ({
          key: file.Key,
          reportNumber: file.Key?.match(/\/(\d+)\.json$/)?.[1] || 'unknown',
          lastModified: file.LastModified?.toISOString()
        }))
      );

      // Get the latest file
      const latestFile = jsonFiles[0];
      if (!latestFile.Key) {
        throw new AppError('Latest test report has no key', 500, 'S3Service.getTestReports');
      }

      logger.log('Selected latest file:', {
        key: latestFile.Key,
        lastModified: latestFile.LastModified?.toISOString(),
        reportNumber: latestFile.Key.match(/\/(\d+)\.json$/)?.[1] || 'unknown',
        age: latestFile.LastModified ? 
          Math.floor((Date.now() - latestFile.LastModified.getTime()) / (1000 * 60 * 60)) + ' hours' : 'unknown'
      });

      // Get historical files (next 10 most recent files)
      const olderFiles = jsonFiles.slice(1, 11);

      const getObjectCommand = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: latestFile.Key
      });

      const latestResponse = await this.executeS3CommandWithRegionHandling<GetObjectCommandOutput>(getObjectCommand);
      const latestContent = await latestResponse.Body?.transformToString();
      
      if (!latestContent) {
        throw new AppError('Failed to read latest test report content', 500, 'S3Service.getTestReports');
      }
      
      const latestReport = JSON.parse(latestContent);
      
      // Extract the actual timestamp from the report
      // Playwright stores the timestamp in config.startTime or stats.startTime
      const reportStartTime = latestReport.config?.startTime || 
                             latestReport.stats?.startTime || 
                             new Date().toISOString();
      
      logger.log('Report timestamps:', {
        fileLastModified: latestFile.LastModified?.toISOString(),
        reportConfigStartTime: latestReport.config?.startTime,
        reportStatsStartTime: latestReport.stats?.startTime,
        usingTimestamp: reportStartTime
      });
      
      // After line 132, add detailed report structure logging
      logger.log('Latest report structure:', {
        hasStats: !!latestReport.stats,
        stats: latestReport.stats,
        suitesCount: Array.isArray(latestReport.suites) ? latestReport.suites.length : 0,
        configStartTime: latestReport.config?.startTime,
        statsStartTime: latestReport.stats?.startTime
      });
      
      // After parsing the latest report (around line 139)
      logger.log('Raw latest report:', {
        hasStats: !!latestReport.stats,
        statsData: latestReport.stats,
        suiteCount: latestReport.suites?.length,
        firstSuite: latestReport.suites?.[0] ? {
          title: latestReport.suites[0].title,
          specsCount: latestReport.suites[0].specs?.length,
          firstSpec: latestReport.suites[0].specs?.[0] ? {
            title: latestReport.suites[0].specs[0].title,
            ok: latestReport.suites[0].specs[0].ok,
            testCount: latestReport.suites[0].specs[0].tests?.length
          } : 'No specs'
        } : 'No suites'
      });
      
      // Extract tests ONLY from the latest report first
      const latestTests: S3TestReport[] = [];
      
      // Extract report number from file key (e.g., "master/6615.json" -> "6615")
      const extractReportNumber = (fileKey: string | undefined): string => {
        if (!fileKey) return '';
        
        // Extract the number from the key (format is typically "master/<number>.json")
        const match = fileKey.match(/\/(\d+)\.json$/);
        if (!match) {
          logger.log('Failed to extract report number from key:', fileKey);
          return '';
        }
        logger.log('Extracted report number:', { fileKey, reportNumber: match[1] });
        return match[1];
      };
      
      const latestReportNumber = extractReportNumber(latestFile.Key);
      logger.log('Latest report number:', { latestReportNumber });
      
      if (Array.isArray(latestReport.suites)) {
        const extractedTests = this.extractTestsFromSuites(latestReport.suites, reportStartTime, latestReportNumber);
        logger.log('Extracted tests from latest report:', {
          reportNumber: latestReportNumber,
          testCount: extractedTests.length,
          testNames: extractedTests.map(t => t.name),
          failedTests: extractedTests.filter(t => t.status === 'failed').map(t => t.name)
        });
        latestTests.push(...extractedTests);
      }
      
      const latestStats: BranchStats = {
        expected: latestReport.stats?.expected || 0,
        skipped: latestReport.stats?.skipped || 0,
        unexpected: latestReport.stats?.unexpected || 0,
        flaky: latestReport.stats?.flaky || 0,
        duration: latestReport.stats?.duration || 0,
        startTime: reportStartTime
      };
      
      logger.log('Latest tests extraction check:', {
        extractedTestsCount: latestTests.length,
        statsTotal: latestStats.expected + latestStats.skipped + latestStats.unexpected,
        difference: latestTests.length - (latestStats.expected + latestStats.skipped + latestStats.unexpected),
        passedCount: latestTests.filter(t => t.status === 'passed').length,
        skippedCount: latestTests.filter(t => t.status === 'skipped').length,
        failedCount: latestTests.filter(t => t.status === 'failed').length,
        reportStartTime
      });
      
      // Now get historical data for stability calculations
      const allTests = [...latestTests]; // Start with latest tests
      
      await Promise.all(olderFiles.map(async (file) => {
        if (!file.Key) return;

        const getObjectCommand = new GetObjectCommand({
          Bucket: this.bucketName,
          Key: file.Key
        });

        const response = await this.executeS3CommandWithRegionHandling<GetObjectCommandOutput>(getObjectCommand);
        const content = await response.Body?.transformToString();
        
        if (!content) return;

        const parsedContent = JSON.parse(content);
        
        // Use the report's timestamp rather than the file's LastModified
        const reportTimestamp = parsedContent.config?.startTime || 
                               parsedContent.stats?.startTime || 
                               file.LastModified?.toISOString() || 
                               new Date().toISOString();

        // Extract report number for this file
        const reportNumber = extractReportNumber(file.Key);

        if (Array.isArray(parsedContent.suites)) {
          const historicalTests = this.extractTestsFromSuites(parsedContent.suites, reportTimestamp, reportNumber);
          allTests.push(...historicalTests);
        }
      }));
      
      // Before transforming test suites
      logger.log('Before transformation:', {
        suiteCount: latestReport.suites?.length,
        suitesWithSpecs: latestReport.suites?.filter((suite: PlaywrightSuite) => suite.specs?.length > 0).length,
        totalSpecs: latestReport.suites?.reduce((acc: number, suite: PlaywrightSuite) => acc + (suite.specs?.length || 0), 0)
      });

      const transformedTestSuites = latestReport.suites.map((currentSuite: PlaywrightSuite) => {
        // After transforming each suite
        logger.log('Processing suite:', {
          title: currentSuite.title,
          specsCount: currentSuite.specs?.length,
          testsExtracted: currentSuite.specs?.map(spec => ({
            title: spec.title,
            ok: spec.ok,
            status: spec.tests?.[0]?.status,
            duration: spec.tests?.[0]?.results?.[0]?.duration
          }))
        });

        return {
          name: currentSuite.title,
          tests: currentSuite.specs.map((spec: PlaywrightSpec) => ({
            name: spec.title,
            passRate: spec.ok ? 100 : 0,
            duration: spec.tests?.[0]?.results?.[0]?.duration || 0,
            skipped: spec.tests?.[0]?.status === 'skipped',
            flaky: false,
            tags: spec.tags || []
          })),
          passRate: currentSuite.specs.every((spec: PlaywrightSpec) => spec.ok) ? 100 : 0,
          duration: currentSuite.specs.reduce((acc: number, spec: PlaywrightSpec) => 
            acc + (spec.tests?.[0]?.results?.[0]?.duration || 0), 0),
          stability: 100,
          isFlaky: false,
          tags: currentSuite.specs[0]?.tags || []
        };
      });

      // After getting the response
      logger.log('S3 Response:', {
        isTruncated: response.IsTruncated,
        keyCount: response.KeyCount,
        contentsLength: response.Contents?.length,
        firstKey: response.Contents?.[0]?.Key,
        lastKey: response.Contents?.[response.Contents?.length - 1]?.Key
      });

      return {
        tests: allTests,
        latestStats: {
          expected: latestStats.expected,
          skipped: latestStats.skipped,
          unexpected: latestStats.unexpected,
          flaky: latestStats.flaky,
          duration: latestStats.duration,
          startTime: latestStats.startTime
        }
      };
    } catch (error: any) {
      throw new AppError(
        error.message || 'Failed to fetch test reports',
        error.statusCode || 500,
        'S3Service.getTestReports'
      );
    }
  }

  // Move extractTestsFromSuites to a separate method for better organization
  private extractTestsFromSuites(suites: any[], runTimestamp: string, reportNumber: string): S3TestReport[] {
    const tests: S3TestReport[] = [];
    let totalTestsFound = 0;
    
    interface PlaywrightSpec {
      id?: string;
      title: string;
      ok: boolean;
      tags?: string[];
      tests?: Array<{
        status: string;
        error?: {
          message: string;
          stack: string;
        };
        results?: Array<{
          duration: number;
        }>;
      }>;
    }

    interface PlaywrightSuite {
      title: string;
      file?: string;
      specs?: PlaywrightSpec[];
      suites?: PlaywrightSuite[];
    }
    
    const processSpec = (spec: PlaywrightSpec, suitePath: string) => {
      totalTestsFound++;
      const testResult = spec.tests?.[0];
      let status: 'passed' | 'failed' | 'skipped';

      // Map Playwright statuses to our status types
      if (testResult?.status === 'skipped') {
        status = 'skipped';
      } else if (testResult?.status === 'expected') {
        status = 'passed';
      } else {
        status = 'failed';
      }

      // Log the final mapping
      logger.log('Status mapping result:', {
        title: spec.title,
        originalStatus: testResult?.status,
        mappedStatus: status,
        ok: spec.ok,
        hasError: !!testResult?.error,
        duration: testResult?.results?.[0]?.duration
      });

      tests.push({
        id: spec.id || String(Math.random()),
        name: spec.title,
        status,
        duration: testResult?.results?.[0]?.duration || 0,
        suite: suitePath,
        timestamp: runTimestamp,
        tags: spec.tags || [],
        error: !spec.ok ? {
          message: testResult?.error?.message || 'Test failed',
          stack: testResult?.error?.stack || 'No stack trace available'
        } : undefined,
        reportNumber
      });
    };
    
    const processSuite = (suite: PlaywrightSuite, parentPath: string = '') => {
      const suitePath = parentPath ? `${parentPath} > ${suite.title}` : suite.title;
      
      // Process specs in this suite
      if (Array.isArray(suite.specs)) {
        suite.specs.forEach(spec => processSpec(spec, suitePath));
      }
      
      // Process nested suites
      if (Array.isArray(suite.suites)) {
        suite.suites.forEach(nestedSuite => processSuite(nestedSuite, suitePath));
      }
    };

    // Process all suites
    for (const suite of suites) {
      processSuite(suite);
    }
    
    // Log summary of extraction
    logger.log('Test extraction summary:', {
      totalTestsFound,
      extractedTestsCount: tests.length,
      uniqueSuites: [...new Set(tests.map(t => t.suite))].length,
      statusCounts: {
        passed: tests.filter(t => t.status === 'passed').length,
        failed: tests.filter(t => t.status === 'failed').length,
        skipped: tests.filter(t => t.status === 'skipped').length
      }
    });
    
    return tests;
  }

  // Add a helper method to execute S3 commands with region handling
  private async executeS3CommandWithRegionHandling<T>(command: any): Promise<T> {
    return AwsS3Helper.executeS3CommandWithRegionHandling(this.s3Client, command);
  }
} 