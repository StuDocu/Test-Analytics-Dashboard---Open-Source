import React from 'react';
import { render, screen } from '@testing-library/react';
import { TestResultsSection } from '../../../components/test-analytics/TestResultsSection';
import { useFeatureFlags } from '../../../config/featureFlags';
import '@testing-library/jest-dom';

// Mock the feature flags hook
jest.mock('../../../config/featureFlags', () => ({
  useFeatureFlags: jest.fn()
}));

// Mock the child components
jest.mock('../../../components/test-analytics/PassRateChart', () => ({
  PassRateChart: () => <div data-testid="pass-rate-chart">Pass Rate Chart</div>
}));

jest.mock('../../../components/test-analytics/DurationDistributionChart', () => ({
  DurationDistributionChart: () => <div data-testid="duration-distribution-chart">Duration Distribution Chart</div>
}));

jest.mock('../../../components/test-analytics/SlowestTestsTable', () => ({
  SlowestTestsTable: () => <div data-testid="slowest-tests-table">Slowest Tests Table</div>
}));

jest.mock('../../../components/test-analytics/BackendTab', () => ({
  BackendTab: () => <div data-testid="backend-tab">Backend Tab</div>
}));

describe('TestResultsSection', () => {
  const mockData = {
    totalTests: 100,
    passedTests: 80,
    failedTests: 15,
    skippedTests: 5,
    flakyTests: 2,
    averageDurationPerTest: 5000,
    overallExecutionTime: 500000,
    lastRunTime: '2024-03-14T12:00:00Z',
    overallSuccessRate: 80,
    overallStability: 98,
    testSuites: [],
    testDurations: []
  };

  const mockTestDurations = [
    { name: 'Test 1', duration: 1000, status: 'PASSED' },
    { name: 'Test 2', duration: 2000, status: 'FAILED' }
  ];

  beforeEach(() => {
    (useFeatureFlags as jest.Mock).mockReturnValue({
      flags: {
        enableDurationDistribution: true,
        enableSlowestTests: true
      }
    });
  });

  it('renders backend tab when testType is backend', () => {
    render(
      <TestResultsSection
        data={mockData}
        testType="backend"
        testDurations={mockTestDurations}
        testTypeTitle="Backend"
      />
    );

    expect(screen.getByTestId('backend-tab')).toBeInTheDocument();
  });

  it('renders all sections for e2e tests when features are enabled', () => {
    render(
      <TestResultsSection
        data={mockData}
        testType="e2e"
        testDurations={mockTestDurations}
        testTypeTitle="E2E"
      />
    );

    expect(screen.getByText('Test Results')).toBeInTheDocument();
    expect(screen.getByTestId('pass-rate-chart')).toBeInTheDocument();
    expect(screen.getByTestId('duration-distribution-chart')).toBeInTheDocument();
    expect(screen.getByTestId('slowest-tests-table')).toBeInTheDocument();
  });

  it('renders all sections for integration tests when features are enabled', () => {
    render(
      <TestResultsSection
        data={mockData}
        testType="integration"
        testDurations={mockTestDurations}
        testTypeTitle="Integration"
      />
    );

    expect(screen.getByText('Test Results')).toBeInTheDocument();
    expect(screen.getByTestId('pass-rate-chart')).toBeInTheDocument();
    expect(screen.getByTestId('duration-distribution-chart')).toBeInTheDocument();
    expect(screen.getByTestId('slowest-tests-table')).toBeInTheDocument();
  });

  it('hides duration distribution when feature is disabled', () => {
    (useFeatureFlags as jest.Mock).mockReturnValue({
      flags: {
        enableDurationDistribution: false,
        enableSlowestTests: true
      }
    });

    render(
      <TestResultsSection
        data={mockData}
        testType="e2e"
        testDurations={mockTestDurations}
        testTypeTitle="E2E"
      />
    );

    expect(screen.queryByTestId('duration-distribution-chart')).not.toBeInTheDocument();
    expect(screen.getByTestId('slowest-tests-table')).toBeInTheDocument();
  });

  it('hides slowest tests table when feature is disabled', () => {
    (useFeatureFlags as jest.Mock).mockReturnValue({
      flags: {
        enableDurationDistribution: true,
        enableSlowestTests: false
      }
    });

    render(
      <TestResultsSection
        data={mockData}
        testType="e2e"
        testDurations={mockTestDurations}
        testTypeTitle="E2E"
      />
    );

    expect(screen.getByTestId('duration-distribution-chart')).toBeInTheDocument();
    expect(screen.queryByTestId('slowest-tests-table')).not.toBeInTheDocument();
  });

  it('returns null when no data is provided', () => {
    const { container } = render(
      <TestResultsSection
        data={null as any}
        testType="e2e"
        testDurations={mockTestDurations}
        testTypeTitle="E2E"
      />
    );

    expect(container.firstChild).toBeNull();
  });
}); 