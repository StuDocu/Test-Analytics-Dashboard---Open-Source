import { parseStringPromise } from 'xml2js';
import { AppError } from '../utils/AppError';
import { S3Client, GetObjectCommand, GetObjectCommandOutput } from '@aws-sdk/client-s3';
import { logger } from '../utils/logger';
import { XmlTestSuiteResult, XmlTestCaseResult, XmlReportSummary, TestsByLayer, XmlTestCaseResultLayer } from '@api/generated/models';
import { AwsS3Helper } from '../utils/awsS3Helper';

export class PhpReportXmlService {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly reportKey: string;
  
  constructor() {
    this.bucketName = process.env.AWS_PHP_REPORT_BUCKET_NAME ?? 'dev.studocu.php-coverage';
    this.reportKey = 'master/junit_report.xml';

    // Use the common AWS S3 helper to create the S3 client
    this.s3Client = AwsS3Helper.createS3Client({
      bucketName: this.bucketName,
      serviceName: 'PhpReportXmlService'
    });
  }

  /**
   * Parse the XML report file and return a structured result
   */
  async parseXmlReport(): Promise<XmlReportSummary> {
    try {
      // Fetch the XML file from S3
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: this.reportKey
      });

      const response = await AwsS3Helper.executeS3CommandWithRegionHandling<GetObjectCommandOutput>(this.s3Client, command);
      
      if (!response.Body) {
        throw new Error('No body in S3 response');
      }
      
      const xmlData = await response.Body.transformToString();

      if (!xmlData) {
        throw new AppError('Failed to read XML report from S3: response body is empty', 500, 'PhpReportXmlService');
      }
      
      // Parse XML to JS object
      const result = await parseStringPromise(xmlData, {
        explicitArray: false,
        mergeAttrs: true
      });
      
      if (!result.testsuites) {
        throw new AppError('Invalid XML report format: missing testsuites element', 500, 'PhpReportXmlService');
      }
      
      // Process the testsuites
      const testSuites = this.processTestSuites(result.testsuites);
      
      // Calculate summary statistics
      const summary: XmlReportSummary = {
        totalTests: 0,
        passedTests: 0,
        failedTests: 0,
        skippedTests: 0,
        warningTests: 0,
        errors: 0,
        warnings: 0,
        executionTime: 0,
        testSuites: testSuites,
        suitesWithWarnings: []
      };
      
      // Aggregate the stats
      this.aggregateStats(testSuites, summary);
      
      return summary;
    } catch (error) {
      logger.error(`Error in parseXmlReport: ${error instanceof Error ? error.message : 'Unknown error'}`);
      
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(
        `Failed to parse XML report: ${error instanceof Error ? error.message : 'Unknown error'}`,
        500,
        'PhpReportXmlService',
        error instanceof Error ? error : undefined
      );
    }
  }

  /**
   * Extract all test cases from test suites recursively
   */
  private extractAllTestCases(testSuites: XmlTestSuiteResult[], excludeWarnings: boolean = false): XmlTestCaseResult[] {
    const testCases: XmlTestCaseResult[] = [];
    
    for (const suite of testSuites) {
      // Add test cases from this suite
      if (suite.testcases) {
        const filteredTestCases = excludeWarnings 
          ? suite.testcases.filter((tc: XmlTestCaseResult) => tc.status !== 'warning')
          : suite.testcases;
        testCases.push(...filteredTestCases);
      }
      
      // Recursively add test cases from nested suites
      if (suite.testsuites) {
        testCases.push(...this.extractAllTestCases(suite.testsuites, excludeWarnings));
      }
    }
    
    return testCases;
  }
  
  /**
   * Determine the layer of a test case (backend-unit, backend-integration, or api)
   * based on file path and naming conventions
   */
  private determineTestLayer(testCase: XmlTestCaseResult): XmlTestCaseResultLayer {
    const filePath = testCase.file ?? '';
    
    // First check special folder rules
    if (filePath.includes('/tests/Laravel/Functional/') || filePath.includes('/Pipeline/')) {
      return 'backend-integration';
    }
    
    if (filePath.includes('/tests/Suites/Api/')) {
      return 'api';
    }

    if (filePath.includes('/Http/RestAPI')) {
      return 'api';
    }
    
    // Then check tests/App folder rules
    if (filePath.includes('/tests/App/')) {
      // Unit tests: ends with UnitTest.php or ComponentTest.php
      if (filePath.endsWith('UnitTest.php') || filePath.endsWith('ComponentTest.php')) {
        return 'backend-unit';
      }
      
      // Integration tests: ends with FunctionalTest.php or ModelBindingTest.php
      if (filePath.endsWith('FunctionalTest.php') || filePath.endsWith('ModelBindingTest.php')) {
        return 'backend-integration';
      }
      
      // API tests: ends with EndpointTest.php
      if (filePath.endsWith('EndpointTest.php')) {
        return 'api';
      }
    }
    return 'backend-integration'; // Default to integration test if no specific rule matches
  }
  
  /**
   * Process test suites recursively
   */
  private processTestSuites(testsuites: any): XmlTestSuiteResult[] {
    // Handle undefined or empty testsuite
    if (!testsuites || !testsuites.testsuite) {
      return [];
    }
    
    // Handle single testsuite case
    const suites = Array.isArray(testsuites.testsuite) ? testsuites.testsuite : [testsuites.testsuite];
    
    return suites.map((suite: any) => {
      const result: XmlTestSuiteResult = {
        name: suite.name ?? 'Unknown',
        tests: parseInt(suite.tests ?? '0', 10),
        assertions: parseInt(suite.assertions ?? '0', 10),
        errors: parseInt(suite.errors ?? '0', 10),
        warnings: parseInt(suite.warnings ?? '0', 10),
        failures: parseInt(suite.failures ?? '0', 10),
        skipped: parseInt(suite.skipped ?? '0', 10),
        time: parseFloat(suite.time ?? '0')
      };
      
      // Only add file if it exists
      if (suite.file) {
        result.file = suite.file;
      }
      
      // Process test cases first
      if (suite.testcase) {
        const testcases = Array.isArray(suite.testcase) ? suite.testcase : [suite.testcase];
        result.testcases = testcases.map((testcase: any) => this.processTestCase(testcase));
      }
      
      // Then process nested test suites
      if (suite.testsuite) {
        result.testsuites = this.processTestSuites({ testsuite: suite.testsuite });
      }
      
      return result;
    });
  }
  
  /**
   * Process a single test case
   */
  private processTestCase(testcase: any): XmlTestCaseResult {
    const result: XmlTestCaseResult = {
      name: testcase.name ?? 'Unknown',
      class: testcase.class ?? 'Unknown',
      file: testcase.file ?? 'Unknown',
      line: parseInt(testcase.line ?? '0', 10),
      assertions: parseInt(testcase.assertions ?? '0', 10),
      time: parseFloat(testcase.time ?? '0'),
      status: 'passed'
    };
    
    // Check skipped first since it's a direct property
    if (testcase.skipped !== undefined) {
      result.status = 'skipped';
    } else if (testcase.failure) {
      result.status = 'failed';
      result.failure = {
        message: testcase.failure.message ?? 'Test failed',
        content: (testcase.failure._ ?? testcase.failure) ?? ''
      };
    } else if (testcase.warning) {
      result.status = 'warning';
      result.warning = {
        type: testcase.warning.type ?? 'Warning',
        message: testcase.warning._ ?? testcase.warning.content ?? testcase.warning ?? '',
        content: testcase.warning._ ?? testcase.warning.content ?? testcase.warning ?? ''
      };
    }
    
    // Set the layer property based on file path
    result.layer = this.determineTestLayer(result);
    
    return result;
  }
  
  /**
   * Aggregate statistics from test suites
   */
  private aggregateStats(testSuites: XmlTestSuiteResult[], summary: XmlReportSummary) {
    // Initialize warning tracking
    summary.suitesWithWarnings = [];
    
    // For execution time, only use the root suite's time since it includes child suites
    summary.executionTime = testSuites.reduce((total, suite) => total + suite.time, 0);

    // First, collect all test cases into a flat array to avoid double counting
    const allTestCases: XmlTestCaseResult[] = [];
    const warningTestCases: XmlTestCaseResult[] = [];
    
    const collectTestCases = (suites: XmlTestSuiteResult[]) => {
        for (const suite of suites) {
            // Track errors and warnings from the suite
            summary.errors += suite.errors;
            summary.warnings += suite.warnings;
            
            // Track suites with warnings
            if (suite.warnings > 0) {
                const warningTestsInSuite = suite.testcases?.filter((tc: XmlTestCaseResult) => tc.status === 'warning') || [];
                
                if (warningTestsInSuite.length > 0) {
                    summary.suitesWithWarnings.push({
                        name: suite.name,
                        warnings: suite.warnings,
                        warningTestCases: warningTestsInSuite.map((tc: XmlTestCaseResult) => ({
                            name: tc.name,
                            warning: {
                                type: tc.warning?.type || 'Warning',
                                message: tc.warning?.message || '',
                                content: tc.warning?.content || ''
                            }
                        }))
                    });
                }
            }
            
            // If this suite has test cases, process them
            if (suite.testcases) {
                // Split test cases into warning and non-warning
                const warningTests = suite.testcases.filter((tc: XmlTestCaseResult) => tc.status === 'warning');
                const nonWarningTests = suite.testcases.filter((tc: XmlTestCaseResult) => tc.status !== 'warning');
                
                // Add warning tests to warningTestCases
                warningTestCases.push(...warningTests);
                
                // Add all non-warning tests
                const newTestCases = nonWarningTests.filter((tc: XmlTestCaseResult) => 
                    !allTestCases.some(existingTc => 
                        existingTc.name === tc.name && 
                        existingTc.class === tc.class && 
                        existingTc.file === tc.file
                    )
                );
                
                allTestCases.push(...newTestCases);
            }
            
            // Process nested suites recursively
            if (suite.testsuites) {
                collectTestCases(suite.testsuites);
            }
        }
    };
    
    // Collect all test cases
    collectTestCases(testSuites);
    
    // Count test cases
    summary.totalTests = allTestCases.length;
    summary.passedTests = allTestCases.filter((tc: XmlTestCaseResult) => tc.status === 'passed').length;
    summary.failedTests = allTestCases.filter((tc: XmlTestCaseResult) => tc.status === 'failed').length;
    summary.skippedTests = allTestCases.filter((tc: XmlTestCaseResult) => tc.status === 'skipped').length;
    summary.warningTests = warningTestCases.length;
  }

  /**
   * Parse the XML report and return tests categorized by layer (unit, integration, api)
   */
  async getTestsByLayer(): Promise<TestsByLayer> {
    try {
      const summary = await this.parseXmlReport();
      
      const result: TestsByLayer = {
            unitTests: 0,
            integrationTests: 0,
            apiTests: 0
      };
      
      // Extract and categorize all test cases, excluding warning tests
      const allTestCases = this.extractAllTestCases(summary.testSuites, true);
      
      // Categorize tests by layer
      for (const testCase of allTestCases) {
        const testLayer = this.determineTestLayer(testCase);
        
        switch (testLayer) {
          case 'backend-unit':
            result.unitTests++;
            break;
          case 'api':
            result.apiTests++;
            break;
          case 'backend-integration':
            result.integrationTests++;
            break;
        }
      }     
      
      return result;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(
        `Failed to get tests by layer: ${error instanceof Error ? error.message : 'Unknown error'}`,
        500,
        'PhpReportXmlService',
        error instanceof Error ? error : undefined
      );
    }
  }
} 