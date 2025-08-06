import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import type { BugData } from 'test-analytics-api';
import { extractData } from '../utils/apiUtils';

// Define query keys for better caching
export const BUGS_QUERY_KEY = ['bugs'];

export function useGetBugsData() {
  const result = useQuery({
    queryKey: BUGS_QUERY_KEY,
    queryFn: async () => {
      try {
        const response = await apiClient.get('/bugs');
        const data = extractData<BugData[]>(response.data);
        
        // Validate the data structure
        if (!Array.isArray(data)) {
          console.error('Invalid bugs data format:', data);
          throw new Error('Invalid data format received from API');
        }

        // Validate each bug object
        const validatedData = data.map(bug => {
          if (!bug.id || !bug.createdAt) {
            console.warn('Bug missing required fields:', bug);
          }
          return bug;
        });

        return validatedData || [];
      } catch (error) {
        console.error('Error fetching bugs:', error);
        throw error;
      }
    },
    retry: false, // Don't retry on error for predictable test behavior
    staleTime: 5 * 60 * 1000, // Consider data stale after 5 minutes
  });
  
  // Ensure data is always an array
  let data = result.data;
  if (data === null || data === undefined || (typeof data === 'object' && Object.keys(data).length === 0)) {
    data = [];
  }
  
  return {
    ...result,
    data,
    error: result.error
  };
}

export default useGetBugsData; 