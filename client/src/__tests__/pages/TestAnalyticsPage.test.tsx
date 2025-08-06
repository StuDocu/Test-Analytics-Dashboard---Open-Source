import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { TestAnalyticsPage } from '../../pages/TestAnalyticsPage';
import { useGetDetailedTestReportData, useGetIntegrationTestReportData } from '../../hooks';
import '@testing-library/jest-dom';

// Mock the hooks
jest.mock('../../hooks', () => ({
  useGetDetailedTestReportData: jest.fn(),
  useGetIntegrationTestReportData: jest.fn()
}));

// Mock Chart.js to prevent DOM errors
jest.mock('react-chartjs-2', () => ({
  Line: () => null,
  Bar: () => null,
  Doughnut: () => null
}));

describe('TestAnalyticsPage', () => {
  const mockE2EData = {
    totalTests: 100,
    passedTests: 80,
    failedTests: 15,
    skippedTests: 3,
    flakyTests: 2,
    averageDurationPerTest: 5000,
    overallExecutionTime: 500000,
    lastRunTime: '2024-03-14T12:00:00Z',
    overallSuccessRate: 80,
    overallStability: 98,
    testSuites: [],
    testDurations: []
  };

  const mockIntegrationData = {
    ...mockE2EData,
    totalTests: 50,
    passedTests: 45
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Set default mock implementations for both hooks
    (useGetDetailedTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: null
    });
    (useGetIntegrationTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: null,
      refetch: jest.fn()
    });
  });

  it('renders loading state for E2E tests while preserving header', () => {
    (useGetDetailedTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: null,
      isLoading: true
    });

    render(<TestAnalyticsPage />);
    
    // Header should be visible
    expect(screen.getByText('Test Analytics Dashboard')).toBeInTheDocument();
    expect(screen.getByText(/Comprehensive overview/)).toBeInTheDocument();
    
    // Tab selector should be visible
    expect(screen.getByText('E2E Tests')).toBeInTheDocument();
    expect(screen.getByText('FE Integration Tests')).toBeInTheDocument();
    
    // Loading message should be visible
    expect(screen.getByText('Loading test analytics data...')).toBeInTheDocument();
  });

  it('renders loading state for integration tests while preserving header', () => {
    (useGetDetailedTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: mockE2EData,
      isLoading: false
    });
    (useGetIntegrationTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: null,
      isLoading: true,
      refetch: jest.fn()
    });

    render(<TestAnalyticsPage />);
    
    // Switch to integration tab
    fireEvent.click(screen.getByText('FE Integration Tests'));
    
    // Header should be visible
    expect(screen.getByText('Test Analytics Dashboard')).toBeInTheDocument();
    expect(screen.getByText(/Comprehensive overview/)).toBeInTheDocument();
    
    // Tab selector should be visible
    expect(screen.getByText('E2E Tests')).toBeInTheDocument();
    expect(screen.getByText('FE Integration Tests')).toBeInTheDocument();
    
    // Loading message should be visible
    expect(screen.getByText('Loading test analytics data...')).toBeInTheDocument();
  });

  it('renders error state for E2E tests while preserving header', () => {
    const error = new Error('Failed to fetch E2E test data');
    (useGetDetailedTestReportData as jest.Mock).mockReturnValue({
      error,
      data: null,
      isLoading: false
    });

    render(<TestAnalyticsPage />);
    
    // Header should be visible
    expect(screen.getByText('Test Analytics Dashboard')).toBeInTheDocument();
    expect(screen.getByText(/Comprehensive overview/)).toBeInTheDocument();
    
    // Tab selector should be visible
    expect(screen.getByText('E2E Tests')).toBeInTheDocument();
    expect(screen.getByText('FE Integration Tests')).toBeInTheDocument();
    
    // Error message should be visible
    expect(screen.getByText('E2E Tests Error')).toBeInTheDocument();
    expect(screen.getByText('Failed to fetch E2E test data')).toBeInTheDocument();
  });

  it('renders error state for integration tests with retry option while preserving header', () => {
    const error = new Error('Failed to fetch integration test data');
    const mockRefetch = jest.fn();
    
    (useGetDetailedTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: mockE2EData,
      isLoading: false
    });
    (useGetIntegrationTestReportData as jest.Mock).mockReturnValue({
      error,
      data: null,
      isLoading: false,
      refetch: mockRefetch
    });

    render(<TestAnalyticsPage />);
    
    // Switch to integration tab
    fireEvent.click(screen.getByText('FE Integration Tests'));
    
    // Header should be visible
    expect(screen.getByText('Test Analytics Dashboard')).toBeInTheDocument();
    expect(screen.getByText(/Comprehensive overview/)).toBeInTheDocument();
    
    // Tab selector should be visible
    expect(screen.getByText('E2E Tests')).toBeInTheDocument();
    expect(screen.getByText('FE Integration Tests')).toBeInTheDocument();
    
    // Error message should be visible
    expect(screen.getByText('Integration Tests Error')).toBeInTheDocument();
    expect(screen.getByText('Failed to fetch integration test data')).toBeInTheDocument();
    
    // Retry button should be visible
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('renders E2E test data correctly with preserved layout', () => {
    (useGetDetailedTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: mockE2EData
    });

    render(<TestAnalyticsPage />);

    // Header should be visible
    expect(screen.getByText('Test Analytics Dashboard')).toBeInTheDocument();
    expect(screen.getByText(/Comprehensive overview/)).toBeInTheDocument();
    
    // Tab selector should be visible
    expect(screen.getByText('E2E Tests')).toBeInTheDocument();
    expect(screen.getByText('FE Integration Tests')).toBeInTheDocument();
    
    // Test data should be visible
    expect(screen.getByText('100')).toBeInTheDocument(); // Total tests
    expect(screen.getByText(/80.*passed/)).toBeInTheDocument(); // Passed tests
    expect(screen.getByText(/15.*failed/)).toBeInTheDocument(); // Failed tests
    expect(screen.getByText(/3.*skipped/)).toBeInTheDocument(); // Skipped tests
    expect(screen.getByText('2 flaky tests detected')).toBeInTheDocument(); // Flaky tests
  });

  it('renders integration test data correctly with preserved layout', () => {
    (useGetDetailedTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: mockE2EData
    });
    (useGetIntegrationTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: mockIntegrationData
    });

    render(<TestAnalyticsPage />);
    
    // Switch to integration tab
    fireEvent.click(screen.getByText('FE Integration Tests'));

    // Header should be visible
    expect(screen.getByText('Test Analytics Dashboard')).toBeInTheDocument();
    expect(screen.getByText(/Comprehensive overview/)).toBeInTheDocument();
    
    // Tab selector should be visible
    expect(screen.getByText('E2E Tests')).toBeInTheDocument();
    expect(screen.getByText('FE Integration Tests')).toBeInTheDocument();
    
    // Test data should be visible
    expect(screen.getByText('50')).toBeInTheDocument(); // Total tests
    expect(screen.getByText(/45.*passed/)).toBeInTheDocument(); // Passed tests
  });

  it('switches between E2E and Integration tabs while preserving layout', () => {
    (useGetDetailedTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: mockE2EData
    });
    (useGetIntegrationTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: mockIntegrationData
    });

    render(<TestAnalyticsPage />);
    
    // Header should always be visible
    expect(screen.getByText('Test Analytics Dashboard')).toBeInTheDocument();
    expect(screen.getByText(/Comprehensive overview/)).toBeInTheDocument();
    
    // Initially shows E2E data
    expect(screen.getByText('100')).toBeInTheDocument();
    
    // Switch to integration tab
    fireEvent.click(screen.getByText('FE Integration Tests'));
    expect(screen.getByText('50')).toBeInTheDocument();
    
    // Switch back to E2E tab
    fireEvent.click(screen.getByText('E2E Tests'));
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('displays correct section headers with preserved layout', () => {
    (useGetDetailedTestReportData as jest.Mock).mockReturnValue({
      error: null,
      data: mockE2EData
    });

    render(<TestAnalyticsPage />);

    // Header should be visible
    expect(screen.getByText('Test Analytics Dashboard')).toBeInTheDocument();
    expect(screen.getByText(/Comprehensive overview/)).toBeInTheDocument();
    
    // Tab selector should be visible
    expect(screen.getByText('E2E Tests')).toBeInTheDocument();
    expect(screen.getByText('FE Integration Tests')).toBeInTheDocument();
    
    // Section headers should be visible
    expect(screen.getByText('Test Results')).toBeInTheDocument();
    expect(screen.getByText('Test Duration Distribution')).toBeInTheDocument();
    expect(screen.getByText('Top 10 Slowest E2E Tests')).toBeInTheDocument();
  });
}); 