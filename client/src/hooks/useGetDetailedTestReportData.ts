import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import type { DetailedTestReport } from 'test-analytics-api';
import { extractData } from '../utils/apiUtils';

// Define query keys for better caching
export const DETAILED_TEST_REPORT_QUERY_KEY = ['detailed-test-report'];

export function useGetDetailedTestReportData() {
  const result = useQuery({
    queryKey: DETAILED_TEST_REPORT_QUERY_KEY,
    queryFn: async () => {
      try {
        const response = await apiClient.get('/reports/detailed');
        return extractData<DetailedTestReport>(response.data);
      } catch (error) {
        console.error('Error fetching detailed test report:', error);
        throw error;
      }
    }
  });
  
  return result;
}

export default useGetDetailedTestReportData;