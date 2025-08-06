import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useGetIntegrationTestReportData, INTEGRATION_TEST_REPORT_QUERY_KEY } from '../../hooks/useGetIntegrationTestReportData';
import { apiClient } from '../../lib/api';
import React from 'react';

// Mock the API client
jest.mock('../../lib/api', () => ({
  apiClient: {
    get: jest.fn()
  }
}));

// Mock apiClient.get implementation
const mockApiGet = apiClient.get as jest.Mock;

// Create a wrapper with QueryClientProvider for the renderHook function
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        cacheTime: 0
      }
    }
  });
  
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('useGetIntegrationTestReportData', () => {
  beforeEach(() => {
    mockApiGet.mockClear();
  });

  it('should use the correct query key', () => {
    expect(INTEGRATION_TEST_REPORT_QUERY_KEY).toEqual(['integration-test-report']);
  });

  it('should fetch integration test report data successfully', async () => {
    // Mock the API response
    const mockTestReport = {
      totalTests: 150,
      passedTests: 140,
      failedTests: 7,
      skippedTests: 3,
      flakyTests: 5,
      overallSuccessRate: 93.3,
      overallStability: 95,
      averageDurationPerTest: 150,
      overallExecutionTime: 22500,
      lastRunTime: '2023-06-02T10:00:00Z',
      testSuites: [
        {
          id: '1',
          name: 'Integration Suite 1',
          tests: [],
          passRate: 0.95, // Integration tests use decimal pass rates
          duration: 4500,
          stability: 96,
          skipped: false
        }
      ],
      testDurations: [
        { name: 'Integration Test 1', duration: 75 },
        { name: 'Integration Test 2', duration: 125 }
      ]
    };
    
    mockApiGet.mockResolvedValueOnce({ data: mockTestReport });
    
    // Render the hook within the QueryClientProvider
    const { result } = renderHook(() => useGetIntegrationTestReportData(), {
      wrapper: createWrapper()
    });
    
    // Initially, it should be loading
    expect(result.current.isLoading).toBe(true);
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the API was called correctly
    expect(mockApiGet).toHaveBeenCalledWith('/reports/integration');
    
    // Verify the data is correct
    expect(result.current.data).toEqual(mockTestReport);
    expect(result.current.error).toBeNull();
  });

  it('should handle API error', async () => {
    // Mock an API error
    const mockError = new Error('Failed to fetch integration test report data');
    mockApiGet.mockRejectedValueOnce(mockError);
    
    // Render the hook
    const { result } = renderHook(() => useGetIntegrationTestReportData(), {
      wrapper: createWrapper()
    });
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the API was called
    expect(mockApiGet).toHaveBeenCalledWith('/reports/integration');
    
    // Verify the error is captured
    expect(result.current.error).toBeTruthy();
  });
  
  it('should handle empty response', async () => {
    // Mock empty response
    mockApiGet.mockResolvedValueOnce({ data: {} });
    
    // Render the hook
    const { result } = renderHook(() => useGetIntegrationTestReportData(), {
      wrapper: createWrapper()
    });
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the API was called
    expect(mockApiGet).toHaveBeenCalledWith('/reports/integration');
    
    // Verify empty object is returned
    expect(result.current.data).toEqual({});
  });
}); 