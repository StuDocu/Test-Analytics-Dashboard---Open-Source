import { useMemo } from 'react';
import type { TestSuite, TestData } from 'test-analytics-api/generated/models';

export interface TestDurationDataItem {
  name: string;
  duration: number;
  status: 'FLAKY' | 'SKIPPED' | 'PASSED' | 'FAILED';
  tags: string[];
}

const getTestStatus = (test: TestData): TestDurationDataItem['status'] => {
  if (test.flaky) return 'FLAKY';
  if (test.skipped) return 'SKIPPED';
  return test.passRate > 0 ? 'PASSED' : 'FAILED';
};

export function useTestDurations(testSuites?: TestSuite[]): TestDurationDataItem[] {
  return useMemo<TestDurationDataItem[]>(() => {
    if (!testSuites) return [];
    
    return testSuites.flatMap(suite => 
      (suite.tests ?? []).map(test => ({
        name: test.name,
        duration: test.duration,
        status: getTestStatus(test),
        tags: test.tags.length === 0 ? (suite.tags ?? []) : test.tags
      }))
    );
  }, [testSuites]);
} 