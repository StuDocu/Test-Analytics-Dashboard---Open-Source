import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTestPyramid, TEST_PYRAMID_QUERY_KEY } from '../../hooks/useTestPyramid';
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

describe('useTestPyramid', () => {
  beforeEach(() => {
    mockApiGet.mockClear();
    
    // Disable all console methods during tests
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(console, 'info').mockImplementation(() => {});
  });
  
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should use the correct query key', () => {
    expect(TEST_PYRAMID_QUERY_KEY).toEqual(['test-pyramid']);
  });

  it('should fetch test pyramid data from multiple endpoints successfully', async () => {
    // Mock responses for all four API calls
    mockApiGet.mockImplementation((url) => {
      if (url === '/reports/sonar') {
        return Promise.resolve({
          data: {
            frontend: {
              unitTests: 200
            }
          }
        });
      } else if (url === '/reports/detailed') {
        return Promise.resolve({
          data: {
            totalTests: 14
          }
        });
      } else if (url === '/reports/integration') {
        return Promise.resolve({
          data: {
            totalTests: 80
          }
        });
      } else if (url === '/reports/php-xml') {
        return Promise.resolve({
          data: {
            testsByLayer: {
              unitTests: 446,
              integrationTests: 6014,
              apiTests: 3577
            }
          }
        });
      }
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });
    
    // Render the hook
    const { result } = renderHook(() => useTestPyramid(), {
      wrapper: createWrapper()
    });
    
    // Initially, it should be loading
    expect(result.current.isLoading).toBe(true);
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the APIs were called
    expect(mockApiGet).toHaveBeenCalledTimes(4);
    expect(mockApiGet).toHaveBeenCalledWith('/reports/sonar');
    expect(mockApiGet).toHaveBeenCalledWith('/reports/detailed');
    expect(mockApiGet).toHaveBeenCalledWith('/reports/integration');
    expect(mockApiGet).toHaveBeenCalledWith('/reports/php-xml');
    
    // Verify the combined data structure
    expect(result.current.data).toBeTruthy();
    if (result.current.data) {
      // Check backend structure (from php-xml response)
      expect(result.current.data.backend.current.unitTests).toBe(446);
      expect(result.current.data.backend.current.integrationTests).toBe(6014);
      expect(result.current.data.backend.current.apiTests).toBe(3577);
      
      // Check frontend structure (dynamic values)
      expect(result.current.data.frontend.current.unitTests).toBe(200);
      expect(result.current.data.frontend.current.integrationTests).toBe(80);
      expect(result.current.data.frontend.current.e2eTests).toBe(14);
    }
  });

  it('should handle API error', async () => {
    // Mock an API error on one of the endpoints
    mockApiGet.mockImplementation((url) => {
      if (url === '/reports/sonar') {
        return Promise.resolve({ data: { frontend: { unitTests: 200 } } });
      } else if (url === '/reports/detailed') {
        return Promise.reject(new Error('Failed to fetch detailed test report'));
      }
      return Promise.resolve({ data: {} });
    });
    
    // Render the hook
    const { result } = renderHook(() => useTestPyramid(), {
      wrapper: createWrapper()
    });
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the error is captured
    expect(result.current.error).toBeTruthy();
    expect(console.error).toHaveBeenCalled();
  });

  it('should handle undefined data in responses', async () => {
    // Mock responses with undefined data
    mockApiGet.mockImplementation((url) => {
      return Promise.resolve({
        data: null
      });
    });
    
    // Render the hook
    const { result } = renderHook(() => useTestPyramid(), {
      wrapper: createWrapper()
    });
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the combined data handles undefined values
    expect(result.current.data).toBeTruthy();
    if (result.current.data) {
      // Check that all values default to 0 when source data is undefined
      expect(result.current.data.backend.current.unitTests).toBe(0);
      expect(result.current.data.backend.current.integrationTests).toBe(0);
      expect(result.current.data.backend.current.apiTests).toBe(0);
      expect(result.current.data.frontend.current.unitTests).toBe(0);
      expect(result.current.data.frontend.current.integrationTests).toBe(0);
      expect(result.current.data.frontend.current.e2eTests).toBe(0);
    }
  });
}); 