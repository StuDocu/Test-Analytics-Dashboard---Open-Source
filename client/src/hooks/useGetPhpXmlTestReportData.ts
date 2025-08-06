import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import type { GetPhpXmlTestReportQueryResponse } from 'test-analytics-api';
import { extractData } from '../utils/apiUtils';

// Define query keys for better caching
export const PHP_XML_TEST_REPORT_QUERY_KEY = ['php-xml-test-report'];

export function useGetPhpXmlTestReportData() {
  const result = useQuery({
    queryKey: PHP_XML_TEST_REPORT_QUERY_KEY,
    queryFn: async () => {
      try {
        const response = await apiClient.get('/reports/php-xml');
        return extractData<GetPhpXmlTestReportQueryResponse>(response.data);
      } catch (error) {
        console.error('Error fetching PHP XML test report:', error);
        throw error;
      }
    }
  });
  
  return result;
}

export default useGetPhpXmlTestReportData; 