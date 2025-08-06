
import { TestService } from '../../services/testService';
import { S3Service } from '../../services/s3Service';
import { S3TestReport } from '../../types';

// Mock the S3Service
jest.mock('../../services/s3Service');

// Mock the FeatureOwnershipService
jest.mock('../../services/featureOwnershipService', () => ({
  FeatureOwnershipService: jest.fn().mockImplementation(() => ({
    loadFeatureOwnershipData: jest.fn().mockResolvedValue([]),
    getTeamByFeatureId: jest.fn().mockReturnValue(undefined)
  }))
}));

describe('TestService', () => {
  let testService: TestService;
  let mockS3Service: jest.Mocked<S3Service>;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Setup the S3Service mock with functions that match the actual implementation
    mockS3Service = {
      getTestReports: jest.fn(),
      getTestSuiteData: jest.fn(),
      // Add other methods as needed
    } as unknown as jest.Mocked<S3Service>;
    
    // Mock the S3Service constructor to return our mock instance
    (S3Service as jest.Mock).mockImplementation(() => mockS3Service);
    
    // Initialize TestService with mocked S3Service
    testService = new TestService();
  });

  describe('getDetailedTestReport', () => {
    it('should return a detailed test report', async () => {
      // Arrange
      const mockTestData: S3TestReport[] = [
        {
          id: 'test-1',
          name: 'Test 1',
          status: 'passed',
          duration: 100,
          timestamp: new Date().toISOString(),
          tags: ['unit', 'critical'],
          suite: 'Unit Tests'
        },
        {
          id: 'test-2',
          name: 'Test 2',
          status: 'failed',
          duration: 200,
          timestamp: new Date().toISOString(),
          tags: ['integration'],
          suite: 'Integration Tests'
        },
        {
          id: 'test-3',
          name: 'Test 3',
          status: 'skipped',
          duration: 0,
          timestamp: new Date().toISOString(),
          tags: ['unit'],
          suite: 'Unit Tests'
        }
      ];
      
      // Mock S3Service.getTestReports to return test data
      mockS3Service.getTestReports.mockResolvedValue({
        tests: mockTestData,
        latestStats: {
          expected: 1,
          skipped: 1,
          unexpected: 1,
          flaky: 0,
          duration: 300,
          startTime: new Date().toISOString()
        }
      });
      
      // Act
      const result = await testService.getDetailedTestReport();
      
      // Assert
      expect(mockS3Service.getTestReports).toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(result.totalTests).toBe(3);
      expect(result.passedTests).toBe(1);
      expect(result.failedTests).toBe(1);
      expect(result.skippedTests).toBe(1);
    });
    
    it('should handle errors when fetching reports', async () => {
      // Arrange
      const mockError = new Error('Failed to fetch test reports');
      mockS3Service.getTestReports.mockRejectedValue(mockError);
      
      // Act & Assert
      await expect(testService.getDetailedTestReport()).rejects.toThrow();
    });

    it('should calculate totalFlakyTests correctly', async () => {
      // Arrange
      const timestamp = new Date().toISOString();
      const mockTestData: S3TestReport[] = [
        // Flaky test with mixed results
        {
          id: 'flaky-1',
          name: 'Flaky Test 1',
          status: 'passed',
          duration: 100,
          timestamp,
          tags: ['flaky'],
          suite: 'Flaky Suite'
        },
        {
          id: 'flaky-1-prev',
          name: 'Flaky Test 1',
          status: 'failed',
          duration: 100,
          timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          tags: ['flaky'],
          suite: 'Flaky Suite',
          error: { message: 'Test failed', stack: 'stack trace' }
        },
        // Another flaky test
        {
          id: 'flaky-2',
          name: 'Flaky Test 2',
          status: 'failed',
          duration: 100,
          timestamp,
          tags: ['flaky'],
          suite: 'Another Suite',
          error: { message: 'Test failed', stack: 'stack trace' }
        },
        {
          id: 'flaky-2-prev',
          name: 'Flaky Test 2',
          status: 'passed',
          duration: 100,
          timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          tags: ['flaky'],
          suite: 'Another Suite'
        },
        // Stable test
        {
          id: 'stable',
          name: 'Stable Test',
          status: 'passed',
          duration: 100,
          timestamp,
          tags: ['stable'],
          suite: 'Stable Suite'
        },
        {
          id: 'stable-prev',
          name: 'Stable Test',
          status: 'passed',
          duration: 100,
          timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          tags: ['stable'],
          suite: 'Stable Suite'
        }
      ];
      
      // Mock S3Service.getTestReports to return test data with flaky tests
      mockS3Service.getTestReports.mockResolvedValue({
        tests: mockTestData,
        latestStats: {
          expected: 2,
          skipped: 0,
          unexpected: 1,
          flaky: 0, // S3 doesn't report flaky correctly
          duration: 300,
          startTime: timestamp
        }
      });
      
      // Act
      const result = await testService.getDetailedTestReport();
      
      // Assert
      expect(result.flakyTests).toBe(2); // Should detect 2 flaky tests
      
      // Check that flaky tests are marked correctly in test suites
      const flakySuite = result.testSuites.find(s => s.name === 'Flaky Suite');
      const anotherSuite = result.testSuites.find(s => s.name === 'Another Suite');
      const stableSuite = result.testSuites.find(s => s.name === 'Stable Suite');
      
      expect(flakySuite!.isFlaky).toBe(true);
      expect(anotherSuite!.isFlaky).toBe(true);
      expect(stableSuite!.isFlaky).toBe(false);
      
      // Check individual tests
      const flakyTest1 = flakySuite!.tests.find(t => t.name === 'Flaky Test 1');
      const flakyTest2 = anotherSuite!.tests.find(t => t.name === 'Flaky Test 2');
      const stableTest = stableSuite!.tests.find(t => t.name === 'Stable Test');
      
      expect(flakyTest1!.flaky).toBe(true);
      expect(flakyTest2!.flaky).toBe(true);
      expect(stableTest!.flaky).toBe(false);
    });
  });

  // Add tests for getLatestTestResults method
  describe('getLatestTestResults', () => {
    it('should return latest test results with flaky tests count from latestStats', async () => {
      // Arrange
      const timestamp = new Date().toISOString();
      const mockTestData: S3TestReport[] = [
        // Test with mixed results
        {
          id: 'test-1-latest',
          name: 'Test 1',
          status: 'passed',
          duration: 100,
          timestamp,
          tags: ['flaky'],
          suite: 'Mixed Suite'
        },
        {
          id: 'test-1-prev',
          name: 'Test 1',
          status: 'failed',
          duration: 100,
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          tags: ['flaky'],
          suite: 'Mixed Suite',
          error: { message: 'Test failed', stack: 'stack trace' }
        }
      ];
      
      // Mock S3Service.getTestReports to return test data
      mockS3Service.getTestReports.mockResolvedValue({
        tests: mockTestData,
        latestStats: {
          expected: 1,
          skipped: 0,
          unexpected: 0,
          flaky: 1, // Set flaky count to 1
          duration: 100,
          startTime: timestamp
        }
      });
      
      // Act
      const result = await testService.getLatestTestResults();
      
      // Assert
      expect(result).toBeDefined();
      // This should always pass as we're setting the stats flaky value above
      expect(result.flakyTests).toBe(1);
      
      // Verify we have test suites with the expected name
      expect(result.testSuites.length).toBeGreaterThan(0);
      expect(result.testSuites.find(s => s.name === 'Mixed Suite')).toBeDefined();
    });
  });

  describe('Tracking failed report numbers', () => {
    it('should track failed report numbers for flaky tests', async () => {
      // Arrange - Create test data with multiple reports for the same test,
      // some passed and some failed, each with a different report number
      const mockTestData: S3TestReport[] = [
        // Pass in report 1234
        {
          id: 'test-1-latest',
          name: 'Flaky Test',
          status: 'passed',
          duration: 100,
          timestamp: new Date().toISOString(),
          tags: ['flaky'],
          suite: 'Flaky Suite',
          reportNumber: '1234'
        },
        // Fail in report 2345
        {
          id: 'test-1-prev1',
          name: 'Flaky Test',
          status: 'failed',
          duration: 100,
          timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          tags: ['flaky'],
          suite: 'Flaky Suite',
          error: { message: 'Test failed', stack: 'stack trace' },
          reportNumber: '2345'
        },
        // Pass in report 3456
        {
          id: 'test-1-prev2',
          name: 'Flaky Test',
          status: 'passed',
          duration: 100,
          timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
          tags: ['flaky'],
          suite: 'Flaky Suite',
          reportNumber: '3456'
        },
        // Fail in report 4567
        {
          id: 'test-1-prev3',
          name: 'Flaky Test',
          status: 'failed',
          duration: 100,
          timestamp: new Date(Date.now() - 10800000).toISOString(), // 3 hours ago
          tags: ['flaky'],
          suite: 'Flaky Suite',
          error: { message: 'Test failed', stack: 'stack trace' },
          reportNumber: '4567'
        },
        // Fail in report 5678
        {
          id: 'test-1-prev4',
          name: 'Flaky Test',
          status: 'failed',
          duration: 100,
          timestamp: new Date(Date.now() - 14400000).toISOString(), // 4 hours ago
          tags: ['flaky'],
          suite: 'Flaky Suite',
          error: { message: 'Test failed', stack: 'stack trace' },
          reportNumber: '5678'
        },
        // Fail in report 6789 - this would typically be excluded but it depends on the implementation
        {
          id: 'test-1-prev5',
          name: 'Flaky Test',
          status: 'failed',
          duration: 100,
          timestamp: new Date(Date.now() - 18000000).toISOString(), // 5 hours ago
          tags: ['flaky'],
          suite: 'Flaky Suite',
          error: { message: 'Test failed', stack: 'stack trace' },
          reportNumber: '6789'
        }
      ];
      
      // Mock S3Service.getTestReports to return test data
      mockS3Service.getTestReports.mockResolvedValue({
        tests: mockTestData,
        latestStats: {
          expected: 1,
          skipped: 0,
          unexpected: 0,
          flaky: 1,
          duration: 100,
          startTime: new Date().toISOString()
        }
      });
      
      // Act
      const result = await testService.getDetailedTestReport();
      
      // Assert
      // Find the flaky test in the results
      const flakySuite = result.testSuites.find(s => s.name === 'Flaky Suite');
      expect(flakySuite).toBeDefined();
      
      const flakyTest = flakySuite!.tests.find(t => t.name === 'Flaky Test');
      expect(flakyTest).toBeDefined();
      expect(flakyTest!.flaky).toBe(true);
      
      // Verify the failed report numbers are tracked
      expect(flakyTest!.failedReportNumbers).toBeDefined();
      
      // Should only include failed test reports (not passed ones)
      expect(flakyTest!.failedReportNumbers).not.toContain('1234'); // Passed
      expect(flakyTest!.failedReportNumbers).not.toContain('3456'); // Passed
      
      // Should include these failed report numbers
      expect(flakyTest!.failedReportNumbers).toContain('2345');
      expect(flakyTest!.failedReportNumbers).toContain('4567');
      expect(flakyTest!.failedReportNumbers).toContain('5678');
      
      // The implementation might include the 6789 report or not
      // depending on how many reports it's tracking
    });
    
    it('should not track report numbers for non-flaky tests', async () => {
      // Arrange - Create test data with a stable test
      const mockTestData: S3TestReport[] = [
        // Test always passes
        {
          id: 'test-stable-1',
          name: 'Stable Test',
          status: 'passed',
          duration: 100,
          timestamp: new Date().toISOString(),
          tags: ['stable'],
          suite: 'Stable Suite',
          reportNumber: '1234'
        },
        {
          id: 'test-stable-2',
          name: 'Stable Test',
          status: 'passed',
          duration: 100,
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          tags: ['stable'],
          suite: 'Stable Suite',
          reportNumber: '2345'
        }
      ];
      
      // Mock S3Service.getTestReports to return test data
      mockS3Service.getTestReports.mockResolvedValue({
        tests: mockTestData,
        latestStats: {
          expected: 1,
          skipped: 0,
          unexpected: 0,
          flaky: 0,
          duration: 100,
          startTime: new Date().toISOString()
        }
      });
      
      // Act
      const result = await testService.getDetailedTestReport();
      
      // Assert
      const stableSuite = result.testSuites.find(s => s.name === 'Stable Suite');
      expect(stableSuite).toBeDefined();
      
      const stableTest = stableSuite!.tests.find(t => t.name === 'Stable Test');
      expect(stableTest).toBeDefined();
      expect(stableTest!.flaky).toBeFalsy();
      
      // The failedReportNumbers should be either undefined or an empty array
      if (stableTest!.failedReportNumbers !== undefined) {
        expect(stableTest!.failedReportNumbers).toHaveLength(0);
      }
    });
    
    it('should handle tests with missing report numbers', async () => {
      // Arrange - Create test data with a flaky test that has some reports without report numbers
      const mockTestData: S3TestReport[] = [
        // Pass in latest report with number
        {
          id: 'test-1-latest',
          name: 'Flaky Test',
          status: 'passed',
          duration: 100,
          timestamp: new Date().toISOString(),
          tags: ['flaky'],
          suite: 'Flaky Suite',
          reportNumber: '1234'
        },
        // Fail in earlier report with no report number
        {
          id: 'test-1-prev1',
          name: 'Flaky Test',
          status: 'failed',
          duration: 100,
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          tags: ['flaky'],
          suite: 'Flaky Suite',
          error: { message: 'Test failed', stack: 'stack trace' }
          // No reportNumber
        },
        // Fail in earlier report with report number
        {
          id: 'test-1-prev2',
          name: 'Flaky Test',
          status: 'failed',
          duration: 100,
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          tags: ['flaky'],
          suite: 'Flaky Suite',
          error: { message: 'Test failed', stack: 'stack trace' },
          reportNumber: '3456'
        }
      ];
      
      // Mock S3Service.getTestReports to return test data
      mockS3Service.getTestReports.mockResolvedValue({
        tests: mockTestData,
        latestStats: {
          expected: 1,
          skipped: 0,
          unexpected: 0,
          flaky: 1,
          duration: 100,
          startTime: new Date().toISOString()
        }
      });
      
      // Act
      const result = await testService.getDetailedTestReport();
      
      // Assert
      const flakySuite = result.testSuites.find(s => s.name === 'Flaky Suite');
      const flakyTest = flakySuite!.tests.find(t => t.name === 'Flaky Test');
      
      // Should still be marked as flaky
      expect(flakyTest!.flaky).toBe(true);
      
      // Should only contain the report number that was defined
      expect(flakyTest!.failedReportNumbers).toContain('3456');
      
      // Should not include undefined or empty report numbers
      expect(flakyTest!.failedReportNumbers!.length).toBe(1);
    });
  });
}); 