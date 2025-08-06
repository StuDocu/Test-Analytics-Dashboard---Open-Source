import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useGetSonarTestReportData, SONAR_TEST_REPORT_QUERY_KEY } from '../../hooks/useGetSonarTestReportData';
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

describe('useGetSonarTestReportData', () => {
  beforeEach(() => {
    mockApiGet.mockClear();
  });

  it('should use the correct query key', () => {
    expect(SONAR_TEST_REPORT_QUERY_KEY).toEqual(['sonar-test-report']);
  });

  it('should fetch sonar test report data successfully', async () => {
    // Mock the API response in the new format
    const mockSonarData = {
      backend: {
        unitTests: 446,
        integrationTests: 6014,
        e2eTests: 0
      },
      frontend: {
        unitTests: 178,
        integrationTests: 0,
        e2eTests: 0
      }
    };
    
    mockApiGet.mockResolvedValueOnce({ data: mockSonarData });
    
    // Render the hook within the QueryClientProvider
    const { result } = renderHook(() => useGetSonarTestReportData(), {
      wrapper: createWrapper()
    });
    
    // Initially, it should be loading
    expect(result.current.isLoading).toBe(true);
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the API was called correctly
    expect(mockApiGet).toHaveBeenCalledWith('/reports/sonar');
    
    // Verify the data is correct
    expect(result.current.data).toEqual(mockSonarData);
    expect(result.current.error).toBeNull();
  });

  it('should adapt old format sonar data', async () => {
    // Mock the API response in the old format (just unitTests without backend/frontend structure)
    const mockOldFormatData = {
      unitTests: 1000
    };
    
    mockApiGet.mockResolvedValueOnce({ data: mockOldFormatData });
    
    // Render the hook
    const { result } = renderHook(() => useGetSonarTestReportData(), {
      wrapper: createWrapper()
    });
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the data is adapted to the new format
    expect(result.current.data).toEqual({
      backend: {
        unitTests: 1000, 
        integrationTests: 0,
        e2eTests: 0
      },
      frontend: {
        unitTests: 400, // 40% of total
        integrationTests: 0,
        e2eTests: 0
      }
    });
  });

  it('should handle API error', async () => {
    // Mock an API error
    const mockError = new Error('Failed to fetch sonar test report data');
    mockApiGet.mockRejectedValueOnce(mockError);
    
    // Render the hook
    const { result } = renderHook(() => useGetSonarTestReportData(), {
      wrapper: createWrapper()
    });
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the API was called
    expect(mockApiGet).toHaveBeenCalledWith('/reports/sonar');
    
    // Verify the error is captured
    expect(result.current.error).toBeTruthy();
  });
  
  it('should handle null response', async () => {
    // Mock null response
    mockApiGet.mockResolvedValueOnce({ data: null });
    
    // Render the hook
    const { result } = renderHook(() => useGetSonarTestReportData(), {
      wrapper: createWrapper()
    });
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the API was called
    expect(mockApiGet).toHaveBeenCalledWith('/reports/sonar');
    
    // Verify null is returned
    expect(result.current.data).toBeNull();
  });
}); 