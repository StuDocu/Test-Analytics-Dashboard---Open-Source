export interface TestReport {
  id: string;
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  timestamp: Date;
  suite?: string;
  error?: {
    message: string;
    stack?: string;
  };
}

export interface TestDurationData {
  name: string;
  duration: number;
  status: 'PASSED' | 'FAILED' | 'SKIPPED' | 'FLAKY';
  tags?: string[];
  team?: string; // Add team property
}

export interface ProcessedTestData {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  averageDuration: number;
  testResults: TestReport[];
  failures: {
    testName: string;
    error: string;
    suite?: string;
  }[];
  passRate: number;
}

export interface S3TestReport {
  id: string;
  name: string;
  fullName?: string;  // Full path of the test including suite and spec
  file?: string;      // Source file containing the test
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  suite: string;
  timestamp: string;
  tags?: string[];
  reportNumber?: string; // The report number extracted from the file key
  error?: {
    message: string;
    stack: string;
  };
}

export interface TestData {
  name: string;
  passRate: number;
  duration: number;
  skipped: boolean;
  flaky: boolean;
  failedReportNumbers?: string[]; // List of report numbers where this test failed
  tags?: string[];
  team?: string; // Add team property
}

export interface TestSuite {
  name: string;
  tests: TestData[];
  passRate: number;
  duration: number;
  stability: number;
  isFlaky: boolean;
  tags: string[];
  teams?: string[]; // Add teams property
}

export interface TestSuiteResult extends TestSuite {}

export interface DetailedTestReport {
  overallSuccessRate: number;
  overallStability: number;
  averageDurationPerTest: number;
  overallExecutionTime: number;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  flakyTests: number;
  testSuites: TestSuiteResult[];
  lastRunTime: string;
  testDurations: TestDurationData[];
  teams?: string[]; // Add teams property
}

export interface PlaywrightStats {
  startTime: string;
  duration: number;
  expected: number;  // passed tests
  skipped: number;
  unexpected: number;  // failed tests
  flaky: number;
} 