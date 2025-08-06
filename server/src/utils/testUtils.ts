import { TestData } from '../types/index';

export const calculatePassRate = (tests: TestData[]): number => {
  const nonSkippedTests = tests.filter(test => !test.skipped);
  if (nonSkippedTests.length === 0) return 0;
  
  const totalPassRate = nonSkippedTests.reduce((sum, test) => sum + test.passRate, 0);
  return totalPassRate / nonSkippedTests.length;
};

export const calculateTotalDuration = (tests: TestData[]): number => {
  return tests.reduce((sum, test) => sum + test.duration, 0);
};

export const calculateStability = (tests: TestData[]): number => {
  const nonSkippedTests = tests.filter(test => !test.skipped);
  if (nonSkippedTests.length === 0) return 100;
  
  // A test is considered flaky if it has a pass rate between 0 and 100
  const flakyTests = nonSkippedTests.filter(test => test.passRate > 0 && test.passRate < 100).length;
  return ((nonSkippedTests.length - flakyTests) / nonSkippedTests.length) * 100;
};

export const calculateFlakyTests = (tests: TestData[]): number => {
  return tests.filter(test => test.passRate > 0 && test.passRate < 100).length;
};

export const formatPercentage = (value: number): number => {
  return Math.round(value * 100) / 100;
};

export const formatTimeToSeconds = (ms: number): number => {
  return Math.round(ms / 1000 * 100) / 100;
}; 