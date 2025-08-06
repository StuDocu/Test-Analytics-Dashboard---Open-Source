import React from 'react';
import { Beaker, BarChart } from 'lucide-react';
import { PassRateChart } from './PassRateChart';
import { DurationDistributionChart } from './DurationDistributionChart';
import { SlowestTestsTable } from './SlowestTestsTable';
import { useFeatureFlags } from '../../config/featureFlags';
import type { DetailedTestReport } from 'test-analytics-api/generated/models';
import type { TestTab } from '../common/TestTabSelector';
import { BackendTab } from './BackendTab';

interface TestResultsSectionProps {
  data: DetailedTestReport;
  testType: TestTab;
  testDurations: any[];
  testTypeTitle: string;
}

export const TestResultsSection: React.FC<TestResultsSectionProps> = React.memo(({ 
  data, 
  testType, 
  testDurations,
  testTypeTitle 
}) => {
  const { flags } = useFeatureFlags();

  // Handle backend tab first
  if (testType === 'backend') {
    return <BackendTab />;
  }

  // For non-backend tabs, we need data
  if (!data) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <Beaker className="h-6 w-6 text-indigo-500" />
        <h2 className="text-xl font-semibold">Test Results</h2>
      </div>
      <PassRateChart testSuites={data.testSuites} testType={testType} />
      
      {flags.enableDurationDistribution && (
        <>
          <div className="flex items-center gap-2">
            <BarChart className="h-6 w-6 text-indigo-500" />
            <h2 className="text-xl font-semibold">Test Duration Distribution</h2>
          </div>
          <DurationDistributionChart testDurations={data.testDurations} testType={testType} />
        </>
      )}

      {flags.enableSlowestTests && (
        <SlowestTestsTable 
          testDurations={testDurations} 
          limit={10} 
          title={`Top 10 Slowest ${testTypeTitle} Tests`}
        />
      )}
    </section>
  );
});

TestResultsSection.displayName = 'TestResultsSection'; 