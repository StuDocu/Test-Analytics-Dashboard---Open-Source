import React from 'react';
import { useGetPhpXmlTestReportData } from '../../hooks/useGetPhpXmlTestReportData';
import { SummaryCards } from './SummaryCards';
import { SlowestTestsTable, TestDurationDataItem } from './SlowestTestsTable';
import { DurationDistributionChart } from './DurationDistributionChart';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorDisplay } from '../common/ErrorDisplay';
import { XmlTestCaseResult } from 'test-analytics-api/generated/models';
import { TestCasesTable } from './TestCasesTable';
import { BarChart } from 'lucide-react';
import { ApiError } from '../../types/error';
import { createApiError } from '../../utils/apiUtils';

// Helper function to extract all test cases from nested test suites
const extractAllTestCases = (testSuites: any[]): XmlTestCaseResult[] => {
  const testCases: XmlTestCaseResult[] = [];
  
  const processTestSuite = (suite: any) => {
    // Add test cases from this suite
    if (suite.testcases && Array.isArray(suite.testcases)) {
      testCases.push(...suite.testcases);
    }
    
    // Process nested suites if any
    if (suite.testsuites && Array.isArray(suite.testsuites)) {
      suite.testsuites.forEach(processTestSuite);
    }
  };
  
  testSuites.forEach(processTestSuite);
  return testCases;
};

// Helper function to convert XmlTestCaseResult to TestDurationDataItem
const convertToTestDurationData = (testCase: XmlTestCaseResult): TestDurationDataItem => {
  return {
    name: testCase.name,
    duration: testCase.time * 1000, // Convert seconds to milliseconds
    status: testCase.status === 'warning' ? 'FAILED' : testCase.status.toUpperCase() as 'PASSED' | 'FAILED' | 'SKIPPED' | 'FLAKY',
    tags: [], // Don't include layer as a tag
    layer: testCase.layer // Use layer field directly
  };
};

export const BackendTab: React.FC = () => {
  const { data, isLoading, error } = useGetPhpXmlTestReportData();

  if (isLoading) {
    return <LoadingSpinner message="Loading backend test data..." />;
  }

  if (error) {
    // Cast error to ApiError if it matches the shape
    const apiError = error as ApiError;
    if ('status' in apiError) {
      return <ErrorDisplay error={createApiError(error || "Failed to load backend test data")} title="Backend Tests Error" />;
    } else {
      return <ErrorDisplay error={error.toString()} title="An unexpected error occurred" />;
    }
  }

  if (!data?.summary) {
    return (
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-4">
        <h2 className="text-lg font-semibold mb-2">No Data Available</h2>
        <p className="text-gray-600">
          No backend test data is currently available.
        </p>
      </div>
    );
  }

  const { summary } = data;

  // Extract all test cases for the duration distribution chart
  const testCases = extractAllTestCases(summary.testSuites);

  // Convert test cases to the format expected by SlowestTestsTable
  const testDurations = testCases.map(convertToTestDurationData);

  return (
    <div className="space-y-6">
      <SummaryCards
        totalTests={summary.totalTests}
        passedTests={summary.passedTests}
        failedTests={summary.failedTests}
        flakyTests={summary.warningTests || 0}
        skippedTests={summary.skippedTests}
        avgDuration={summary.executionTime / summary.totalTests}
        totalExecutionTime={summary.executionTime}
        lastRunTime={new Date().toISOString()}
        overallStability={100 - (summary.warningTests / summary.totalTests * 100)}
        showStabilityCard={false}
        testType="backend"
      />

      <section>      
        <TestCasesTable 
          testCases={testCases}
          title="Detailed Test Results"
        />
      </section>
      
      <section>
        <div className="flex items-center mb-4">
          <BarChart className="h-5 w-5 mr-2 text-primary" />
          <h2 className="text-xl font-semibold">Test Duration Distribution</h2>
        </div>
        <DurationDistributionChart 
          testDurations={testCases} 
          testType="backend"
        />
      </section>
      
      <section>
        <SlowestTestsTable 
          testDurations={testDurations}
          title="Top 10 Slowest Backend Tests"
          isBackendTab={true}
        />
      </section>
    </div>
  );
}; 