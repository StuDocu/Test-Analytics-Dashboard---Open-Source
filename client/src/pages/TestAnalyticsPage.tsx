import React, { useMemo } from 'react';
import { useGetDetailedTestReportData, useGetIntegrationTestReportData } from '../hooks';
import { TestTabSelector, TestTab } from '../components/common/TestTabSelector';
import { useFeatureFlags } from '../config/featureFlags';
import { TestAnalyticsContent } from '../components/test-analytics/TestAnalyticsContent';

export const TestAnalyticsPage: React.FC = () => {
  const [activeTab, setActiveTab] = React.useState<TestTab>('e2e');
  const { flags } = useFeatureFlags();

  const {
    data: e2eData,
    error: e2eError,
    isLoading: e2eLoading,
  } = useGetDetailedTestReportData();

  const {
    data: integrationData,
    error: integrationError,
    isLoading: integrationLoading,
    refetch: refetchIntegration,
  } = useGetIntegrationTestReportData();

  // Reset to e2e tab if backend tab is disabled while active
  React.useEffect(() => {
    if (activeTab === 'backend' && !flags.enableBackendTab) {
      setActiveTab('e2e');
    }
  }, [flags.enableBackendTab, activeTab]);

  const currentData = activeTab === 'e2e' ? e2eData : integrationData;
  const currentError = activeTab === 'e2e' ? e2eError : integrationError;
  const isLoading = activeTab === 'e2e' ? e2eLoading : integrationLoading;
  const testTypeTitle = activeTab === 'e2e' ? 'E2E' : 'Integration';

  // Only show tabs that are enabled
  const availableTabs = useMemo(() => {
    const tabs: TestTab[] = [];
    if (flags.enableE2ETestsTab) tabs.push('e2e');
    if (flags.enableIntegrationTestsTab) tabs.push('integration');
    if (flags.enableBackendTab) tabs.push('backend');
    return tabs;
  }, [flags]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Test Analytics Dashboard</h1>
        <p className="text-gray-600">
          Comprehensive overview of test execution results and performance metrics
        </p>
      </header>

      {availableTabs.length > 0 && (
        <TestTabSelector 
          activeTab={activeTab} 
          onChange={setActiveTab}
          availableTabs={availableTabs}
        />
      )}

      <TestAnalyticsContent
        data={currentData}
        error={currentError}
        isLoading={isLoading}
        activeTab={activeTab}
        testTypeTitle={testTypeTitle}
        refetchIntegration={refetchIntegration}
      />
    </div>
  );
};

export default TestAnalyticsPage;