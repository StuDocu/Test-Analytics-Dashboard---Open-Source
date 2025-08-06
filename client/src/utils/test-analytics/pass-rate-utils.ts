import type { TestSuite } from 'test-analytics-api/generated/models';
import { TestType } from '../../hooks/useTestTypeState';

/**
 * Format the pass rate value based on the test type
 */
export const formatPassRate = (rate: number, testType: TestType): string => {
  const isDecimalFormat = testType === 'integration';
  // For integration tests, convert decimal to percentage
  return isDecimalFormat ? `${Math.round(rate * 100)}%` : `${rate}%`;
};

/**
 * Get the CSS width value for progress bars
 */
export const getProgressWidth = (rate: number, testType: TestType): string => {
  const isDecimalFormat = testType === 'integration';
  
  // Handle invalid values
  if (rate === undefined || rate === null || isNaN(rate)) {
    return '0%';
  }
  
  // Constrain the value between 0 and 100%
  let percentage = isDecimalFormat ? rate * 100 : rate;
  
  // Round to 2 decimal places to avoid floating point precision issues
  percentage = Math.round(percentage * 100) / 100;
  
  // Ensure value is within valid range
  percentage = Math.max(0, Math.min(100, percentage));
  
  return `${percentage}%`;
};

/**
 * Get color for duration values based on duration time
 */
export const getDurationColor = (duration: number): string => {
  if (duration < 1000) return 'text-green-600';
  if (duration < 3000) return 'text-yellow-600';
  return 'text-red-600';
};

/**
 * Determine if a test suite is flaky
 */
export const isFlaky = (suite: TestSuite): boolean => {
  // If all tests are skipped, it's not flaky
  if (suite.tests.every(test => test.skipped)) {
    return false;
  }
  
  // A suite is flaky if any of its tests are marked as flaky
  return suite.tests.some(test => test.flaky);
};

/**
 * Get total test count from suites
 */
export const getTotalTestCount = (suites: TestSuite[]): number => {
  return suites.reduce((total, suite) => total + suite.tests.length, 0);
};

/**
 * Extract all unique tags from test suites
 */
export const getAllTags = (testSuites: TestSuite[]): string[] => {
  const tagsSet = new Set<string>();
  testSuites.forEach(suite => {
    suite.tags?.forEach((tag: string) => tagsSet.add(tag));
    suite.tests.forEach(test => {
      test.tags?.forEach((tag: string) => tagsSet.add(tag));
    });
  });
  return Array.from(tagsSet).sort((a, b) => a.localeCompare(b));
}; 