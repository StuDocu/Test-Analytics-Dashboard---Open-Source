import { DetailedTestReport,  S3TestReport, TestData, TestSuite, TestDurationData } from '../types';
import { S3Service } from './s3Service';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { FeatureOwnershipService } from './featureOwnershipService';


export class TestService {
  private readonly s3Service: S3Service;
  private readonly featureOwnershipService: FeatureOwnershipService;

  constructor() {
    this.s3Service = new S3Service();
    this.featureOwnershipService = new FeatureOwnershipService();
  }

  private convertToTestData(test: S3TestReport, isFlaky: boolean, testPassRate?: number, failedReportNumbers?: string[]): TestData {
    logger.log('Converting test data:', {
      name: test.name,
      status: test.status,
      duration: test.duration,
      tags: test.tags,
      isFlaky
    });
  
    let passRate = 0;
    let flaky = false;  // Initialize flaky as false

    if (test.status === 'skipped') {
      passRate = 0;
      flaky = false;  // Explicitly set flaky to false for skipped tests
    } else {
      // Use historical pass rate if available, otherwise use current status
      passRate = testPassRate ?? (test.status === 'passed' ? 100 : 0);
      
      // Mark a test as flaky if it has both passes and failures (pass rate between 0 and 100)
      flaky = passRate > 0 && passRate < 100;
    }

    // Get team ownership info based on tags
    let team: string | undefined;
    if (test.tags && test.tags.length > 0) {
      // Try to find a team for any of the tags (which are feature IDs)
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
      flaky,  // Use our new flaky value based on pass rate
      failedReportNumbers: flaky ? failedReportNumbers : undefined, // Only include failed report numbers for flaky tests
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

  private calculateTestStability(suiteTests: S3TestReport[]): { 
    stability: number; 
    isFlaky: boolean; 
    tags: string[];
    testPassRates: Map<string, number>;
    testFailedReportNumbers: Map<string, string[]>;
    teams: Set<string>; // Add teams to the return value
  } {
    // Group tests by name to analyze their stability
    const testGroups = new Map<string, S3TestReport[]>();
    
    // Sort tests by timestamp (newest first) before grouping
    const sortedTests = [...suiteTests].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    // Get the timestamp of the most recent test
    const mostRecentTimestamp = sortedTests[0]?.timestamp;
    if (!mostRecentTimestamp) {
      return { 
        stability: 100, 
        isFlaky: false, 
        tags: [], 
        testPassRates: new Map(), 
        testFailedReportNumbers: new Map(),
        teams: new Set() // Initialize empty teams set
      };
    }

    // Only consider tests from the last 24 hours
    const oneDayAgo = new Date(new Date(mostRecentTimestamp).getTime() - 24 * 60 * 60 * 1000);
    
    // Filter and group recent tests
    for (const test of sortedTests) {
      const testTime = new Date(test.timestamp);
      if (testTime >= oneDayAgo) {
        const tests = testGroups.get(test.name) || [];
        tests.push(test);
        testGroups.set(test.name, tests);
      }
    }

    let totalStability = 0;
    let testCount = 0;
    const testPassRates = new Map<string, number>();
    const testFailedReportNumbers = new Map<string, string[]>();
    let isFlaky = false;
    const allTags = new Set<string>();
    const teams = new Set<string>(); // Track all teams for this suite

    // Calculate stability for each test
    for (const [testName, tests] of testGroups) {
      if (tests.length === 0) continue;

      // Get the most recent result
      const latestResult = tests[0];
      
      // Collect all tags
      latestResult.tags?.forEach(tag => {
        allTags.add(tag);
        
        // Try to map tag to team
        const team = this.featureOwnershipService.getTeamByFeatureId(tag);
        if (team) teams.add(team);
      });

      // Calculate pass rate
      const passCount = tests.filter(t => t.status === 'passed').length;
      const passRate = (passCount / tests.length) * 100;
      
      // Track failed report numbers
      const failedReports = tests
        .filter(t => t.status === 'failed' && t.reportNumber)
        .map(t => t.reportNumber as string);
      if (failedReports.length > 0) {
        testFailedReportNumbers.set(testName, failedReports);
      }

      // A test is considered flaky if it has both passed and failed in recent runs
      const hasPassedRecently = tests.some(t => t.status === 'passed');
      const hasFailedRecently = tests.some(t => t.status === 'failed');
      if (hasPassedRecently && hasFailedRecently) {
        isFlaky = true;
      }

      testPassRates.set(testName, passRate);
      totalStability += passRate;
      testCount++;
    }

    const averageStability = testCount > 0 ? totalStability / testCount : 100;

    return {
      stability: Math.round(averageStability),
      isFlaky,
      tags: Array.from(allTags),
      testPassRates,
      testFailedReportNumbers,
      teams // Include teams in the result
    };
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
        overallSuccessRate: 100, 
        overallStability: 100,
        averageDurationPerTest: 0 
      };
    }

    // Calculate overall success rate based on pass rates
    const overallSuccessRate = nonSkippedTests.reduce((sum, test) => sum + test.passRate, 0) / nonSkippedTests.length;

    // Calculate overall stability based on flaky tests in the current run
    const flakyTestsInCurrentRun = testSuites.reduce((count, suite) => {
      return count + suite.tests.filter(test => test.flaky).length;
    }, 0);
    const overallStability = ((nonSkippedTests.length - flakyTestsInCurrentRun) / nonSkippedTests.length) * 100;

    // Calculate average duration per test
    const totalDuration = nonSkippedTests.reduce((sum, test) => sum + test.duration, 0);
    const averageDurationPerTest = totalDuration / nonSkippedTests.length;

    return { 
      overallSuccessRate, 
      overallStability,
      averageDurationPerTest 
    };
  }

  async getDetailedTestReport(): Promise<DetailedTestReport> {
    try {
      logger.clear();
      
      // Load feature ownership data first to ensure it's available
      await this.featureOwnershipService.loadFeatureOwnershipData();
      
      const { tests, latestStats } = await this.s3Service.getTestReports();
      logger.log('Received from S3Service:', {
        testsCount: tests?.length,
        latestStats,
        firstTest: tests?.[0],
        uniqueSuites: [...new Set(tests?.map(t => t.suite))]
      });
      
      if (!tests || tests.length === 0) {
        throw new AppError('No test reports found', 404, 'TestService.getDetailedTestReport');
      }

      // Group tests by suite
      const suiteMap = new Map<string, S3TestReport[]>();
      tests.forEach(test => {
        if (!suiteMap.has(test.suite)) {
          suiteMap.set(test.suite, []);
        }
        suiteMap.get(test.suite)?.push(test);
      });

      // Get latest timestamp from tests
      const latestTimestamp = tests.reduce((latest, test) => 
        test.timestamp > latest ? test.timestamp : latest, 
        tests[0].timestamp
      );
      
      // Track all teams for all test suites
      const allTeams = new Set<string>();
      
      // Process each suite
      const testSuites = Array.from(suiteMap.entries()).map(([suiteName, suiteTests]) => {
        const { 
          stability, 
          isFlaky: suiteIsFlaky, 
          tags: suiteTags, 
          testPassRates, 
          testFailedReportNumbers, 
          teams: suiteTeams 
        } = this.calculateTestStability(suiteTests);
        
        // Add suite teams to all teams
        suiteTeams.forEach(team => allTeams.add(team));
        
        const tests = suiteTests.filter(test => test.timestamp === latestTimestamp)
          .map(test => this.convertToTestData(test, suiteIsFlaky, testPassRates.get(test.name), testFailedReportNumbers.get(test.name)));
        
        const nonSkippedTests = tests.filter(t => !t.skipped);
        
        // If all tests are skipped, both isFlaky and passRate should be 0
        const isFlaky = nonSkippedTests.length > 0 ? 
          nonSkippedTests.some(test => test.flaky) : false;
        
        // Change passRate calculation to return 0 when all tests are skipped
        const passRate = nonSkippedTests.length > 0 
          ? nonSkippedTests.reduce((sum, test) => sum + test.passRate, 0) / nonSkippedTests.length
          : 0;  // Changed from 100 to 0

        const tags = Array.from(new Set(suiteTags.flat()));
        
        // Extract teams from the tests and add them to the suite
        const teamsArray = Array.from(suiteTeams);

        return {
          name: suiteName,
          tests,
          passRate,  // Will now be 0 for fully skipped suites
          duration: tests.reduce((sum, test) => sum + test.duration, 0),
          stability,
          isFlaky,
          tags,
          teams: teamsArray // Add teams to the suite
        };
      });

      logger.log('Test suite details:', testSuites.map(suite => ({
        name: suite.name,
        testsCount: suite.tests.length,
        nonSkippedTests: suite.tests.filter(t => !t.skipped).length,
        passRate: suite.passRate,
        stability: suite.stability,
        isFlaky: suite.isFlaky,
        teams: suite.teams
      })));

      // Log sample test data to verify team mapping
      testSuites.forEach((suite, index) => {
        if (suite.tests.length > 0) {
          logger.log(`Suite "${suite.name}" sample test data:`, {
            testsCount: suite.tests.length,
            sampleTest: {
              name: suite.tests[0].name,
              tags: suite.tests[0].tags,
              team: suite.tests[0].team,
              hasTeamProperty: 'team' in suite.tests[0]
            },
            teams: suite.teams
          });
        }
      });

      const overallMetrics = this.calculateOverallMetrics(testSuites);

      // Calculate total flaky tests from the actual test results
      const totalFlakyTests = testSuites.reduce((count, suite) => {
        // Only count tests that are marked as flaky in the current run
        return count + suite.tests.filter(test => 
          test.flaky && test.passRate > 0 && test.passRate < 100
        ).length;
      }, 0);

      const testDurations: TestDurationData[] = testSuites.flatMap(suite => 
        suite.tests.map(test => ({
          name: test.name,
          duration: test.duration,
          status: test.flaky ? 'FLAKY' :
                 test.skipped ? 'SKIPPED' :
                 test.passRate === 100 ? 'PASSED' : 'FAILED',
          tags: test.tags || [],  // Include tags from the test
          team: test.team // Include team information
        }))
      );

      return {
        testSuites,
        totalTests: latestStats.expected + latestStats.unexpected + latestStats.skipped,
        passedTests: latestStats.expected,
        failedTests: latestStats.unexpected,
        skippedTests: latestStats.skipped,
        flakyTests: totalFlakyTests,  // Use our calculated value only
        ...overallMetrics,
        overallExecutionTime: latestStats.duration / 1000,
        lastRunTime: latestTimestamp,
        testDurations,
        teams: Array.from(allTeams) // Add all teams to the result
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new AppError(
          `Failed to get detailed test report: ${error.message}`,
          (error as any).status || 500,
          'TestService.getDetailedTestReport'
        );
      }
      throw new AppError(
        'Failed to get detailed test report: Unknown error',
        500,
        'TestService.getDetailedTestReport'
      );
    }
  }

  public async getLatestTestResults(): Promise<DetailedTestReport> {
    try {
      logger.log('Starting getLatestTestResults...');
      
      // Load feature ownership data first to ensure it's available
      await this.featureOwnershipService.loadFeatureOwnershipData();
      
      const { tests: allTests, latestStats } = await this.s3Service.getTestReports();
      
      // Add more detailed logging about the raw data
      logger.log('Raw data from S3:', {
        totalTests: allTests.length,
        latestStats: {
          expected: latestStats.expected,
          skipped: latestStats.skipped,
          unexpected: latestStats.unexpected,
          flaky: latestStats.flaky,
          duration: latestStats.duration
        },
        firstTestSample: allTests[0]
      });

      if (!allTests || allTests.length === 0) {
        throw new AppError(
          'No test reports found',
          404,
          'TestService.getLatestTestReport'
        );
      }

      // Sort tests by timestamp (newest first) to ensure we get the latest
      const sortedTests = [...allTests].sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      
      // Get latest timestamp from sorted tests
      const latestTimestamp = sortedTests[0].timestamp;
      logger.log(`Latest timestamp: ${latestTimestamp}`);
      
      // Filter tests to only include latest run
      const latestTests = allTests.filter(test => test.timestamp === latestTimestamp);
      
      // Log detailed information about timestamps
      const uniqueTimestamps = [...new Set(allTests.map(t => t.timestamp))].sort();
      logger.log('Timestamp analysis:', {
        latestTimestamp,
        uniqueTimestamps,
        timestampCounts: uniqueTimestamps.map(ts => ({
          timestamp: ts,
          count: allTests.filter(t => t.timestamp === ts).length
        })),
        latestTestsCount: latestTests.length
      });

      // Group tests by suite
      const suiteMap = new Map<string, S3TestReport[]>();
      latestTests.forEach(test => {
        if (!suiteMap.has(test.suite)) {
          suiteMap.set(test.suite, []);
        }
        suiteMap.get(test.suite)?.push(test);
      });
      logger.log(`Number of suites: ${suiteMap.size}`);

      // Track all teams for all test suites
      const allTeams = new Set<string>();

      const testSuites = Array.from(suiteMap.entries()).map(([suiteName, suiteTests]) => {
        const { 
          stability, 
          isFlaky: suiteIsFlaky, 
          tags: suiteTags, 
          testPassRates, 
          testFailedReportNumbers,
          teams: suiteTeams 
        } = this.calculateTestStability(suiteTests);
        
        // Add suite teams to all teams
        suiteTeams.forEach(team => allTeams.add(team));
        
        const tests = latestTests.filter(test => test.suite === suiteName)
          .map(test => this.convertToTestData(test, suiteIsFlaky, testPassRates.get(test.name), testFailedReportNumbers.get(test.name)));
        
        const nonSkippedTests = tests.filter(t => !t.skipped);
        
        // If all tests are skipped, both isFlaky and passRate should be 0
        const isFlaky = nonSkippedTests.length > 0 ? 
          nonSkippedTests.some(test => test.flaky) : false;
        
        // Change passRate calculation to return 0 when all tests are skipped
        const passRate = nonSkippedTests.length > 0 
          ? nonSkippedTests.reduce((sum, test) => sum + test.passRate, 0) / nonSkippedTests.length
          : 0;  // Changed from 100 to 0

        const tags = Array.from(new Set(suiteTags.flat()));
        
        // Extract teams from the tests and add them to the suite
        const teamsArray = Array.from(suiteTeams);

        return {
          name: suiteName,
          tests,
          passRate,  // Will now be 0 for fully skipped suites
          duration: tests.reduce((sum, test) => sum + test.duration, 0),
          stability,
          isFlaky,
          tags,
          teams: teamsArray // Add teams to the suite
        };
      });

      logger.log('Test suite details:', testSuites.map(suite => ({
        name: suite.name,
        testsCount: suite.tests.length,
        nonSkippedTests: suite.tests.filter(t => !t.skipped).length,
        passRate: suite.passRate,
        stability: suite.stability,
        isFlaky: suite.isFlaky,
        teams: suite.teams
      })));

      logger.log('Raw Playwright stats before processing:', {
        expected: latestStats.expected,
        skipped: latestStats.skipped,
        unexpected: latestStats.unexpected,
        flaky: latestStats.flaky,
        duration: latestStats.duration
      });

      // Verify the stats match the Playwright report
      logger.log('Verifying stats match Playwright report:', {
        totalFromStats: latestStats.expected + latestStats.skipped + latestStats.unexpected,
        totalFromTests: latestTests.length,
        passedFromStats: latestStats.expected,
        passedFromTests: latestTests.filter(t => t.status === 'passed').length,
        skippedFromStats: latestStats.skipped,
        skippedFromTests: latestTests.filter(t => t.status === 'skipped').length,
        failedFromStats: latestStats.unexpected,
        failedFromTests: latestTests.filter(t => t.status === 'failed').length
      });

      // Add testDurations calculation with team info
      const testDurations: TestDurationData[] = testSuites.flatMap(suite => 
        suite.tests.map(test => ({
          name: test.name,
          duration: test.duration,
          status: test.flaky ? 'FLAKY' :
                 test.skipped ? 'SKIPPED' :
                 test.passRate === 100 ? 'PASSED' : 'FAILED',
          tags: test.tags || [],  // Include tags from the test
          team: test.team // Include team information
        }))
      );

      // Add testDurations to the result object
      const result = {
        testSuites,
        totalTests: latestStats.expected + latestStats.skipped + latestStats.unexpected,
        passedTests: latestStats.expected,
        failedTests: latestStats.unexpected,
        skippedTests: latestStats.skipped,
        flakyTests: latestStats.flaky || 0,
        ...this.calculateOverallMetrics(testSuites),
        overallExecutionTime: latestStats.duration / 1000,
        lastRunTime: latestStats.startTime || latestTimestamp,
        testDurations,
        teams: Array.from(allTeams) // Add all teams to the result
      };

      // Add a final verification step
      logger.log('Final verification - comparing stats with test counts:', {
        statsTotal: latestStats.expected + latestStats.skipped + latestStats.unexpected,
        latestTestsCount: latestTests.length,
        difference: (latestStats.expected + latestStats.skipped + latestStats.unexpected) - latestTests.length,
        lastRunTime: result.lastRunTime
      });

      // If there's a significant difference, use the test counts instead
      if (Math.abs(latestStats.expected + latestStats.skipped + latestStats.unexpected - latestTests.length) > 5) {
        logger.log('WARNING: Significant difference between stats and test counts, using test counts instead');
        result.totalTests = latestTests.length;
        result.passedTests = latestTests.filter(t => t.status === 'passed').length;
        result.skippedTests = latestTests.filter(t => t.status === 'skipped').length;
      }

      logger.log('Final result object:', JSON.stringify(result, null, 2));

      // At the end of getLatestTestResults before returning the result
      logger.log('Final check - comparing with expected values:', {
        expectedTotal: 578 + 74 + 0, // 652
        actualTotal: result.totalTests,
        expectedPassed: 578,
        actualPassed: result.passedTests,
        expectedSkipped: 74,
        actualSkipped: result.skippedTests,
        expectedFlaky: 0,
        actualFlaky: result.flakyTests,
        expectedDuration: 1793349.341 / 1000, // in seconds
        actualDuration: result.overallExecutionTime
      });

      // Add this before returning the result
      logger.log('Final check - testSuites structure:', {
        suitesCount: testSuites.length,
        firstSuite: testSuites[0] ? {
          name: testSuites[0].name,
          testsCount: testSuites[0].tests.length,
          hasPassRate: 'passRate' in testSuites[0],
          passRateValue: testSuites[0].passRate,
          teams: testSuites[0].teams
        } : 'No suites'
      });

      // Add this to verify the interface matches
      const resultKeys = Object.keys(result);
      logger.log('Result keys check:', {
        hasTestSuites: resultKeys.includes('testSuites'),
        hasTotalTests: resultKeys.includes('totalTests'),
        hasPassedTests: resultKeys.includes('passedTests'),
        hasSkippedTests: resultKeys.includes('skippedTests'),
        hasFlakyTests: resultKeys.includes('flakyTests'),
        hasOverallSuccessRate: resultKeys.includes('overallSuccessRate'),
        hasOverallExecutionTime: resultKeys.includes('overallExecutionTime'),
        hasLastRunTime: resultKeys.includes('lastRunTime'),
        hasTeams: resultKeys.includes('teams')
      });

      // Add this before returning the result
      const requiredKeys = [
        'testSuites', 'totalTests', 'passedTests', 'skippedTests', 'flakyTests',
        'overallSuccessRate', 'overallExecutionTime', 'lastRunTime', 'teams'
      ];

      const missingKeys = requiredKeys.filter(key => !(key in result));
      if (missingKeys.length > 0) {
        logger.log('WARNING: Missing required keys in result:', missingKeys);
      }

      return result;
    } catch (error) {
      if (error instanceof Error) {
        throw new AppError(
          `Failed to get latest test results: ${error.message}`,
          (error as any).status || 500,
          'TestService.getLatestTestResults'
        );
      }
      throw new AppError(
        'Failed to get latest test results: Unknown error',
        500,
        'TestService.getLatestTestResults'
      );
    }
  }
} 