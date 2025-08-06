import React from 'react';
import { SummaryCards } from './SummaryCards';
import { TestResultsSection } from './TestResultsSection';
import { LoadingFallback } from './LoadingFallback';
import { ErrorDisplay } from '../common/ErrorDisplay';
import { useTestDurations } from '../../hooks/useTestDurations';
import { calculateAverageDuration } from '../../utils/test-analytics/duration-utils';
import { createApiError } from '../../utils/apiUtils';
import type { DetailedTestReport } from 'test-analytics-api/generated/models';
import type { TestTab } from '../common/TestTabSelector';

export interface TestAnalyticsContentProps {
  data: DetailedTestReport | null | undefined;
  error: unknown;
  isLoading: boolean;
  activeTab: TestTab;
  testTypeTitle: string;
  refetchIntegration?: () => void;
}

export const TestAnalyticsContent: React.FC<TestAnalyticsContentProps> = ({
  data: currentData,
  error: currentError,
  isLoading,
  activeTab,
  testTypeTitle,
  refetchIntegration
}) => {
  const extractedTestDurations = useTestDurations(currentData?.testSuites ?? []);

  if (isLoading) {
    return <LoadingFallback />;
  }

  if (currentError || !currentData) {
    return (
      <div className="relative min-h-[400px]">
        <div className="absolute inset-0 flex items-center justify-center">
          <ErrorDisplay 
            error={createApiError(currentError)} 
            title={`${testTypeTitle} Tests Error`}
            retry={activeTab === 'integration' ? refetchIntegration : undefined} 
          />
        </div>
      </div>
    );
  }

  // For backend tab, we don't need the currentData
  if (activeTab === 'backend') {
    return (
      <div className="space-y-6">
        <TestResultsSection 
          data={currentData as DetailedTestReport}
          testType={activeTab}
          testDurations={[]}
          testTypeTitle={testTypeTitle}
        />
      </div>
    );
  }

  const avgDurationInSeconds = calculateAverageDuration(
    currentData.averageDurationPerTest,
    currentData.testDurations
  );

  return (
    <div className="space-y-6">
      <SummaryCards
        totalTests={currentData.totalTests}
        passedTests={currentData.passedTests}
        failedTests={currentData.failedTests}
        skippedTests={currentData.skippedTests}
        flakyTests={currentData.flakyTests}
        avgDuration={avgDurationInSeconds}
        totalExecutionTime={currentData.overallExecutionTime}
        lastRunTime={currentData.lastRunTime}
        overallStability={currentData.overallStability}
        testType={activeTab}
      />

      <TestResultsSection 
        data={currentData}
        testType={activeTab}
        testDurations={extractedTestDurations}
        testTypeTitle={testTypeTitle}
      />
    </div>
  );
}; 