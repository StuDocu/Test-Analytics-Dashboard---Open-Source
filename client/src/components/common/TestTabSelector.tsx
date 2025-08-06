import React from 'react';
import { useFeatureFlags } from '../../config/featureFlags';
import { cn } from '../../utils/cn';

export type TestTab = 'e2e' | 'integration' | 'backend';

interface TabSelectorProps {
  activeTab: TestTab;
  onChange: (tab: TestTab) => void;
  availableTabs?: TestTab[];
}

export const TestTabSelector: React.FC<TabSelectorProps> = ({ activeTab, onChange, availableTabs }) => {
  const { flags } = useFeatureFlags();

  const getTabLabel = (tab: TestTab): string => {
    switch (tab) {
      case 'e2e':
        return 'E2E Tests';
      case 'integration':
        return 'FE Integration Tests';
      case 'backend':
        return 'Backend';
      default:
        return tab;
    }
  };

  // If availableTabs is not provided, use feature flags to determine available tabs
  const tabs = availableTabs ?? [
    ...(flags.enableE2ETestsTab ? ['e2e' as const] : []),
    ...(flags.enableIntegrationTestsTab ? ['integration' as const] : []),
    ...(flags.enableBackendTab ? ['backend' as const] : [])
  ];

  return (
    <div className="border-b border-gray-200">
      <nav className="-mb-px flex space-x-8">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => onChange(tab)}
            className={cn(
              'whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm',
              activeTab === tab
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            )}
          >
            {getTabLabel(tab)}
          </button>
        ))}
      </nav>
    </div>
  );
};