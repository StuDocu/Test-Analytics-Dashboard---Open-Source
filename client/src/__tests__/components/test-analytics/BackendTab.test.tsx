import React from 'react';
import { render, screen } from '@testing-library/react';
import { BackendTab } from '../../../components/test-analytics/BackendTab';
import '@testing-library/jest-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PHP_XML_TEST_REPORT_QUERY_KEY } from '../../../hooks/useGetPhpXmlTestReportData';
import { GetPhpXmlTestReportQueryResponse } from 'test-analytics-api';

// Mock the chart components to avoid canvas errors
jest.mock('react-chartjs-2', () => ({
  Bar: () => <div data-testid="mocked-bar-chart">Bar Chart</div>,
  Line: () => <div data-testid="mocked-line-chart">Line Chart</div>,
}));

const mockTestData: GetPhpXmlTestReportQueryResponse = {
  summary: {
    totalTests: 100,
    passedTests: 90,
    failedTests: 5,
    skippedTests: 5,
    warningTests: 2,
    errors: 3,
    warnings: 2,
    executionTime: 150,
    testSuites: [],
    suitesWithWarnings: []
  },
  testsByLayer: {
    unitTests: 50,
    integrationTests: 30,
    apiTests: 20
  }
};

describe('BackendTab', () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  const renderWithQueryClient = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>
    );
  };

  beforeEach(() => {
    queryClient.clear();
  });
  
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the backend tab with correct content', () => {
    // Set up the mock data in the query client
    queryClient.setQueryData(PHP_XML_TEST_REPORT_QUERY_KEY, mockTestData);
    
    renderWithQueryClient(<BackendTab />);
    
    // Check for summary card content
    expect(screen.getByText('100')).toBeInTheDocument(); // Total tests
    expect(screen.getByText(/90.*passed/)).toBeInTheDocument(); // Passed tests
    expect(screen.getByText(/5.*failed/)).toBeInTheDocument(); // Failed tests
    expect(screen.getByText(/5.*skipped/)).toBeInTheDocument(); // Skipped tests
    
    // Check for duration chart section
    expect(screen.getByText('Test Duration Distribution')).toBeInTheDocument();
    expect(screen.getByTestId('mocked-bar-chart')).toBeInTheDocument();
    
    // Check for slowest tests table
    expect(screen.getByText('Top 10 Slowest Backend Tests')).toBeInTheDocument();
    
    // The stability card should not be rendered for backend tab
    expect(screen.queryByText('Test Stability')).not.toBeInTheDocument();
  });

  it('renders with proper styling', () => {
    // Set up the mock data
    queryClient.setQueryData(PHP_XML_TEST_REPORT_QUERY_KEY, mockTestData);
    
    renderWithQueryClient(<BackendTab />);
    
    // Check that the container has the correct spacing class
    const container = screen.getByText('Test Duration Distribution').closest('.space-y-6');
    expect(container).toBeInTheDocument();
    
    // Check for grid with 2 columns due to hidden stability card
    const summaryCardsGrid = document.querySelector('.grid.gap-4.md\\:grid-cols-2');
    expect(summaryCardsGrid).toBeInTheDocument();
    
    // Check that charts are properly rendered with mocks
    expect(screen.getByTestId('mocked-bar-chart')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    queryClient.setQueryData(PHP_XML_TEST_REPORT_QUERY_KEY, undefined);
    renderWithQueryClient(<BackendTab />);
    expect(screen.getByText('Loading backend test data...')).toBeInTheDocument();
  });

  it('shows error state when no data is available', () => {
    // Set up the mock data with null summary and testsByLayer
    queryClient.setQueryData(PHP_XML_TEST_REPORT_QUERY_KEY, { 
      summary: null,
      testsByLayer: null 
    });
    
    renderWithQueryClient(<BackendTab />);
    expect(screen.getByText('No Data Available')).toBeInTheDocument();
    expect(screen.getByText('No backend test data is currently available.')).toBeInTheDocument();
  });

  it('shows error state when API returns an error', () => {
    // Set up mock API error
    const apiError = {
      status: 500,
      statusText: 'Internal Server Error',
      message: 'Server error occurred'
    };
    
    // Mock the useGetPhpXmlTestReportData hook to return an error state
    jest.spyOn(require('../../../hooks/useGetPhpXmlTestReportData'), 'useGetPhpXmlTestReportData').mockReturnValue({
      data: undefined,
      isLoading: false,
      error: apiError
    });
    
    renderWithQueryClient(<BackendTab />);
    expect(screen.getByText('Backend Tests Error')).toBeInTheDocument();
    
    // Restore the original implementation
    jest.restoreAllMocks();
  });
}); 