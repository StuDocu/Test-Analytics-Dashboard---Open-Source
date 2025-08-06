import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import type { DetailedTestReport } from 'test-analytics-api';
import { extractData } from '../utils/apiUtils';

// Define query keys for better caching
export const INTEGRATION_TEST_REPORT_QUERY_KEY = ['integration-test-report'];

export function useGetIntegrationTestReportData() {
  const result = useQuery({
    queryKey: INTEGRATION_TEST_REPORT_QUERY_KEY,
    queryFn: async () => {
      try {
        const response = await apiClient.get('/reports/integration');
        return extractData<DetailedTestReport>(response.data);
      } catch (error) {
        console.error('Error fetching integration test report:', error);
        throw error;
      }
    }
  });
  
  return result;
}

export default useGetIntegrationTestReportData;