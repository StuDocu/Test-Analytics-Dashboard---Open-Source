import React from 'react';
import { render, screen } from '@testing-library/react';
import { TestAnalyticsContent } from '../../../components/test-analytics/TestAnalyticsContent';
import { useTestDurations } from '../../../hooks/useTestDurations';
import '@testing-library/jest-dom';

// Mock the hooks
jest.mock('../../../hooks/useTestDurations', () => ({
  useTestDurations: jest.fn()
}));

// Mock the child components
jest.mock('../../../components/test-analytics/SummaryCards', () => ({
  SummaryCards: () => <div data-testid="summary-cards">Summary Cards</div>
}));

jest.mock('../../../components/test-analytics/TestResultsSection', () => ({
  TestResultsSection: () => <div data-testid="test-results-section">Test Results Section</div>
}));

jest.mock('../../../components/test-analytics/LoadingFallback', () => ({
  LoadingFallback: () => <div data-testid="loading-fallback">Loading...</div>
}));

describe('TestAnalyticsContent', () => {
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

  beforeEach(() => {
    jest.clearAllMocks();
    (useTestDurations as jest.Mock).mockReturnValue([]);
  });

  it('renders loading state correctly', () => {
    render(
      <TestAnalyticsContent
        data={null}
        error={null}
        isLoading={true}
        activeTab="e2e"
        testTypeTitle="E2E"
      />
    );

    expect(screen.getByTestId('loading-fallback')).toBeInTheDocument();
  });

  it('renders error state correctly', () => {
    const error = new Error('Test error');
    render(
      <TestAnalyticsContent
        data={null}
        error={error}
        isLoading={false}
        activeTab="e2e"
        testTypeTitle="E2E"
      />
    );

    expect(screen.getByText('E2E Tests Error')).toBeInTheDocument();
    expect(screen.getByText('Test error')).toBeInTheDocument();
  });

  it('renders error state with retry button for integration tests', () => {
    const error = new Error('Test error');
    const mockRefetch = jest.fn();
    
    render(
      <TestAnalyticsContent
        data={null}
        error={error}
        isLoading={false}
        activeTab="integration"
        testTypeTitle="Integration"
        refetchIntegration={mockRefetch}
      />
    );

    expect(screen.getByText('Integration Tests Error')).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('renders backend tab correctly without data', () => {
    render(
      <TestAnalyticsContent
        data={null}
        error={null}
        isLoading={false}
        activeTab="backend"
        testTypeTitle="Backend"
      />
    );

    expect(screen.getByText('Backend Tests Error')).toBeInTheDocument();
    expect(screen.getByText('Unknown error')).toBeInTheDocument();
  });

  it('renders content correctly with data for e2e tests', () => {
    render(
      <TestAnalyticsContent
        data={mockData}
        error={null}
        isLoading={false}
        activeTab="e2e"
        testTypeTitle="E2E"
      />
    );

    expect(screen.getByTestId('summary-cards')).toBeInTheDocument();
    expect(screen.getByTestId('test-results-section')).toBeInTheDocument();
  });

  it('renders content correctly with data for integration tests', () => {
    render(
      <TestAnalyticsContent
        data={mockData}
        error={null}
        isLoading={false}
        activeTab="integration"
        testTypeTitle="Integration"
      />
    );

    expect(screen.getByTestId('summary-cards')).toBeInTheDocument();
    expect(screen.getByTestId('test-results-section')).toBeInTheDocument();
  });

  it('shows error message when no data and not backend tab', () => {
    render(
      <TestAnalyticsContent
        data={null}
        error={null}
        isLoading={false}
        activeTab="e2e"
        testTypeTitle="E2E"
      />
    );

    expect(screen.getByText('E2E Tests Error')).toBeInTheDocument();
    expect(screen.getByText('Unknown error')).toBeInTheDocument();
  });
}); 