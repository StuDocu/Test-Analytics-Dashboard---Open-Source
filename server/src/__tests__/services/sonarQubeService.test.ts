
import { SonarQubeService } from '../../services/sonarQubeService';

// Define a proper type for mocked fetch
type MockedFetch = jest.MockedFunction<typeof global.fetch>;
const originalFetch = global.fetch;

beforeEach(() => {
  jest.clearAllMocks();
  
  // Set up a properly typed fetch mock
  global.fetch = jest.fn().mockImplementation(() => 
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({})
    }) as unknown as Response
  ) as MockedFetch;
});

afterAll(() => {
  global.fetch = originalFetch;
});

describe('SonarQubeService', () => {
  let sonarQubeService: SonarQubeService;

  beforeEach(() => {
    // Set environment variables for testing
    process.env.SONAR_URL = 'https://sonarqube.example.com';
    process.env.SONAR_TOKEN = 'test-token';
    process.env.SONAR_PROJECT_KEY = 'test-project';
    
    sonarQubeService = new SonarQubeService();
  });

  afterEach(() => {
    // Clean up environment variables
    delete process.env.SONAR_URL;
    delete process.env.SONAR_TOKEN;
    delete process.env.SONAR_PROJECT_KEY;
  });

  describe('getUnitTestMetrics', () => {
    it('should fetch metrics successfully', async () => {
      // Mock successful response
      (global.fetch as jest.Mock).mockImplementationOnce(() => 
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            component: {
              measures: [
                { metric: 'tests', value: '100' },
                { metric: 'test_coverage', value: '85.0' },
                { metric: 'test_success_density', value: '95.0' }
              ]
            }
          })
        } as Response)
      );

      // Call the method
      const result = await sonarQubeService.getUnitTestMetrics();

      // Verify the result
      expect(result).toBeDefined();
      expect(result.unitTests).toBe(100);
      expect(result.unitTestCoverage).toBe(85);
      expect(result.unitTestSuccessDensity).toBe(95);
      
      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(global.fetch).toHaveBeenCalledWith(
        'https://sonarqube.example.com/api/measures/component?component=test-project&metricKeys=tests,test_success_density',
        expect.objectContaining({
          headers: {
            'Authorization': 'Bearer test-token'
          }
        })
      );
    });

    it('should throw error when SonarQube config is missing', async () => {
      // Arrange
      delete process.env.SONAR_URL;
      sonarQubeService = new SonarQubeService();

      // Act & Assert
      await expect(sonarQubeService.getUnitTestMetrics()).rejects.toThrow('SonarQube configuration missing');
    });

    it('should handle API failures gracefully', async () => {
      // Mock fetch to return a non-ok response
      (global.fetch as jest.Mock).mockImplementationOnce(() => 
        Promise.resolve({
          ok: false,
          status: 500,
          statusText: 'Internal Server Error',
          json: () => Promise.resolve({ errors: [{ msg: 'Server error' }] })
        } as Response)
      );

      // Act & Assert
      await expect(sonarQubeService.getUnitTestMetrics()).rejects.toThrow('SonarQube API error');
    });

    it('should handle network errors', async () => {
      // Mock fetch to fail with network error
      (global.fetch as jest.Mock).mockImplementationOnce(() => 
        Promise.reject(new Error('Network error'))
      );

      // Act & Assert
      await expect(sonarQubeService.getUnitTestMetrics()).rejects.toThrow('Failed to fetch SonarQube metrics');
    });
  });
}); 