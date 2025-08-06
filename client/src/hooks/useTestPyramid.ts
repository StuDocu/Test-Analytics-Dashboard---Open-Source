import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import type { DetailedTestReport, GetPhpXmlTestReportQueryResponse } from 'test-analytics-api';
import { PyramidSection, extractData } from '../utils/apiUtils';

// Define query keys for better caching
export const TEST_PYRAMID_QUERY_KEY = ['test-pyramid'];

export const useTestPyramid = () => {
  return useQuery({
    queryKey: TEST_PYRAMID_QUERY_KEY,
    queryFn: async () => {
      try {
        // Fetch data from all endpoints
        const [sonarResponse, detailedReportsResponse, integrationReportsResponse, phpXmlResponse] = await Promise.all([
          apiClient.get('/reports/sonar'),
          apiClient.get('/reports/detailed'),
          apiClient.get('/reports/integration'),
          apiClient.get('/reports/php-xml')
        ]);

        const sonarData = extractData<any>(sonarResponse.data);
        const detailedData = extractData<DetailedTestReport>(detailedReportsResponse.data);
        const integrationData = extractData<DetailedTestReport>(integrationReportsResponse.data);
        const phpXmlData = extractData<GetPhpXmlTestReportQueryResponse>(phpXmlResponse.data);

        // Combine dynamic data with hardcoded values
        const pyramidData: PyramidSection = {
          backend: {
            current: {
              unitTests: phpXmlData?.testsByLayer?.unitTests ?? 0,
              integrationTests: phpXmlData?.testsByLayer?.integrationTests ?? 0,
              apiTests: phpXmlData?.testsByLayer?.apiTests ?? 0
            },
            ideal: {
              unitTests: 4000,
              integrationTests: 2000,
              apiTests: 500
            }
          },
          frontend: { 
            current: {
              unitTests: sonarData?.unitTests ?? 
                        (sonarData?.frontend?.unitTests) ?? 0,
              integrationTests: integrationData?.totalTests ?? 0, // Dynamic value from the integration report
              visualTests: 0,
              e2eTests: detailedData?.totalTests ?? 0
            },
            ideal: {
              unitTests: 3000,
              integrationTests: 2000,
              visualTests: 500,
              e2eTests: 14
            }
          }
        };

        return pyramidData;
      } catch (error) {
        console.error('Error fetching test pyramid data:', error);
        throw error;
      }
    }
  });
};

export default useTestPyramid;