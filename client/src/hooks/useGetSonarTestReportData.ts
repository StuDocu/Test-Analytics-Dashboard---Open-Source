import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import type { SonarQubeMetrics } from 'test-analytics-api';
import { extractData } from '../utils/apiUtils';

// Define query keys for better caching
export const SONAR_TEST_REPORT_QUERY_KEY = ['sonar-test-report'];

export function useGetSonarTestReportData() {
  const result = useQuery({
    queryKey: SONAR_TEST_REPORT_QUERY_KEY,
    queryFn: async () => {
      try {
        const response = await apiClient.get('/reports/sonar');
        
        // Extract the raw data
        const rawData = extractData<any>(response.data);
        
        if (!rawData) {
          return null;
        }
        
        // Handle the case where the server returns a different format than expected
        if (rawData && !rawData.backend && !rawData.frontend && rawData.unitTests !== undefined) {
          // Server is returning the old format, adapt it
          const adaptedData: SonarQubeMetrics = {
            backend: {
              unitTests: rawData.unitTests || 0,
              integrationTests: 0, // Not provided by server, using default
              e2eTests: 0          // Not provided by server, using default
            },
            frontend: {
              unitTests: Math.floor((rawData.unitTests || 0) * 0.4), // Estimate frontend as 40% of total
              integrationTests: 0, // Not provided by server, using default
              e2eTests: 0          // Not provided by server, using default
            }
          };
          
          return adaptedData;
        }
        
        // Return the data as is
        return rawData;
      } catch (error) {
        console.error('Error fetching sonar test report:', error);
        throw error;
      }
    }
  });
  
  // Process the data to ensure null is returned when expected
  const processedData = result.data && Object.keys(result.data).length === 0 ? null : result.data;
  
  return {
    ...result,
    data: processedData
  };
}

export default useGetSonarTestReportData;