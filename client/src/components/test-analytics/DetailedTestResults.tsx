import React from 'react';
import type { DetailedTestReport } from 'test-analytics-api/generated/models';
import { SummaryCards } from './SummaryCards';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface Props {
  data: DetailedTestReport;
  isLoading: boolean;
  error: Error | null;
}

export const DetailedTestResults: React.FC<Props> = ({ data, isLoading, error }) => {
  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  // Ensure all required values are present
  if (!data.averageDurationPerTest || !data.overallExecutionTime) {
    return <div>Error: Missing required data</div>;
  }

  const avgDuration = data.averageDurationPerTest / 1000;
  const totalExecutionTime = data.overallExecutionTime;

  return (
    <div className="space-y-6 p-4">
      <SummaryCards
        totalTests={data.totalTests}
        passedTests={data.passedTests}
        failedTests={data.failedTests}
        skippedTests={data.skippedTests}
        flakyTests={data.flakyTests}
        avgDuration={avgDuration}
        totalExecutionTime={totalExecutionTime}
        lastRunTime={data.lastRunTime ?? ''}
        overallStability={data.overallStability ?? 0}
      />
    </div>
  );
}; 