import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useGetBugsData, BUGS_QUERY_KEY } from '../../hooks/useGetBugsData';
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

describe('useGetBugsData', () => {
  beforeEach(() => {
    mockApiGet.mockClear();
  });

  it('should use the correct query key', () => {
    expect(BUGS_QUERY_KEY).toEqual(['bugs']);
  });

  it('should fetch bugs data successfully', async () => {
    // Mock the API response
    const mockBugsData = [
      { id: '1', name: 'Bug 1', status: 'open', team: 'Frontend' },
      { id: '2', name: 'Bug 2', status: 'closed', team: 'Backend' }
    ];
    
    mockApiGet.mockResolvedValueOnce({ data: mockBugsData });
    
    // Render the hook within the QueryClientProvider
    const { result } = renderHook(() => useGetBugsData(), {
      wrapper: createWrapper()
    });
    
    // Initially, it should be loading
    expect(result.current.isLoading).toBe(true);
    
    // Wait for the query to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    
    // Verify the API was called correctly
    expect(mockApiGet).toHaveBeenCalledWith('/bugs');
    
    // Verify the data is correct
    expect(result.current.data).toEqual(mockBugsData);
    expect(result.current.error).toBeNull();
  });

  it('should handle API error', async () => {
    // Mock an API error
    const mockError = new Error('Failed to fetch bugs data');
    mockApiGet.mockRejectedValueOnce(mockError);
    
    // Render the hook
    const { result } = renderHook(() => useGetBugsData(), {
      wrapper: createWrapper()
    });
    
    // Wait for the error state to be set
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
      expect(result.current.error).toBeDefined();
    });
    
    // Verify the API was called
    expect(mockApiGet).toHaveBeenCalledWith('/bugs');
    
    // Verify the error is captured and data is empty
    expect(result.current.data).toEqual([]);
  });

  it('should return empty array when data is null', async () => {
    // Mock a null response
    mockApiGet.mockResolvedValueOnce({ data: null });
    
    // Render the hook
    const { result } = renderHook(() => useGetBugsData(), {
      wrapper: createWrapper()
    });
    
    // Verify the API was called
    expect(mockApiGet).toHaveBeenCalledWith('/bugs');
    
    // Verify an empty array is returned
    expect(result.current.data).toEqual([]);
  });
}); 