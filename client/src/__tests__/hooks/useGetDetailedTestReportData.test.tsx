import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useGetDetailedTestReportData, DETAILED_TEST_REPORT_QUERY_KEY } from '../../hooks/useGetDetailedTestReportData';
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

describe('useGetDetailedTestReportData', () => {
  beforeEach(() => {
    mockApiGet.mockClear();
  });

  it('should use the correct query key', () => {
    expect(DETAILED_TEST_REPORT_QUERY_KEY).toEqual(['detailed-test-report']);
  });

  it('should fetch detailed test report data successfully', async () => {
    // Mock the API response
    const mockTestReport = {
      totalTests: 100,
      passedTests: 90,
      failedTests: 5,
      skippedTests: 5,
      flakyTests: 3,
      overallSuccessRate: 90,
      overallStability: 97,
      averageDurationPerTest: 250,
      overallExecutionTime: 25000,
      lastRunTime: '2023-06-01T10:00:00Z',
      testSuites: [
        {
          id: '1',
          name: 'Test Suite 1',
          tests: [],
          passRate: 95,
          duration: 5000,
          stability: 98,
          skipped: false
        }
      ],
      testDurations: [
        { name: 'Test 1', duration: 100 },
        { name: 'Test 2', duration: 200 }
      ]
    };
    
    mockApiGet.mockResolvedValueOnce({ data: mockTestReport });
    
    // Render the hook within the QueryClientProvider
    const { result } = renderHook(() => useGetDetailedTestReportData(), {
      wrapper: createWrapper()
    });
    
    // Initially, it should be loading
    expect(result.current.isLoading).toBe(true);
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the API was called correctly
    expect(mockApiGet).toHaveBeenCalledWith('/reports/detailed');
    
    // Verify the data is correct
    expect(result.current.data).toEqual(mockTestReport);
    expect(result.current.error).toBeNull();
  });

  it('should handle API error', async () => {
    // Mock an API error
    const mockError = new Error('Failed to fetch test report data');
    mockApiGet.mockRejectedValueOnce(mockError);
    
    // Render the hook
    const { result } = renderHook(() => useGetDetailedTestReportData(), {
      wrapper: createWrapper()
    });
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the API was called
    expect(mockApiGet).toHaveBeenCalledWith('/reports/detailed');
    
    // Verify the error is captured
    expect(result.current.error).toBeTruthy();
  });

  it('should extract data correctly from different response formats', async () => {
    // Test response with data property
    const mockTestReport = {
      totalTests: 100,
      passedTests: 90,
      testSuites: []
    };
    
    mockApiGet.mockResolvedValueOnce({ 
      data: { data: mockTestReport } // Nested data property
    });
    
    // Render the hook
    const { result } = renderHook(() => useGetDetailedTestReportData(), {
      wrapper: createWrapper()
    });
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify data extraction works correctly
    expect(result.current.data).toEqual(mockTestReport);
  });
}); 