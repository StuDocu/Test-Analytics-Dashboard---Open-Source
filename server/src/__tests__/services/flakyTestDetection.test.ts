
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
// Mock the logger to prevent console output during tests
jest.mock('../../utils/logger', () => ({
  logger: {
    log: jest.fn(),
    clear: jest.fn(),
    error: jest.fn()
  }
}));

describe('Flaky Test Detection', () => {
  let testService: TestService;
  let mockS3Service: jest.Mocked<S3Service>;
  
  // Helper to create test reports with varying results
  const createTestReports = (
    testName: string, 
    suiteName: string, 
    results: Array<'passed' | 'failed' | 'skipped'>
  ): S3TestReport[] => {
    return results.map((status, index) => ({
      id: `${testName}-${index}`,
      name: testName,
      status,
      duration: 100,
      timestamp: new Date(Date.now() - index * 3600000).toISOString(), // Each test an hour apart
      tags: ['test'],
      suite: suiteName,
      error: status === 'failed' ? { message: 'Test failed', stack: 'stack trace' } : undefined
    }));
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockS3Service = {
      getTestReports: jest.fn(),
    } as unknown as jest.Mocked<S3Service>;
    
    (S3Service as jest.Mock).mockImplementation(() => mockS3Service);
    
    testService = new TestService();
  });

  describe('calculateTestStability', () => {
    it('should correctly identify flaky tests with mixed results', async () => {
      // Arrange
      const timestamp = new Date().toISOString();
      const mockTestData: S3TestReport[] = [
        ...createTestReports('Flaky Test', 'Test Suite', ['passed', 'failed', 'passed']),
        ...createTestReports('Stable Test', 'Test Suite', ['passed', 'passed', 'passed']),
        ...createTestReports('Failed Test', 'Test Suite', ['failed', 'failed', 'failed']),
      ];
      
      // Make sure all tests have the same timestamp for the latest run
      // This ensures they're considered in the same latest test run
      mockTestData[0].timestamp = timestamp; // Make first Flaky Test the latest
      mockTestData[3].timestamp = timestamp; // Make first Stable Test the latest
      mockTestData[6].timestamp = timestamp; // Make first Failed Test the latest
      
      mockS3Service.getTestReports.mockResolvedValue({
        tests: mockTestData,
        latestStats: {
          expected: 4,
          skipped: 0,
          unexpected: 2,
          flaky: 0, // The S3 stats don't mark flaky tests correctly
          duration: 600,
          startTime: timestamp
        }
      });
      
      // Act
      const result = await testService.getDetailedTestReport();
      
      // Assert
      // Find the test suite
      const testSuite = result.testSuites.find(s => s.name === 'Test Suite');
      expect(testSuite).toBeDefined();
      // The test suite should have flaky tests (the Flaky Test)
      expect(testSuite!.isFlaky).toBe(true);
      
      // Check individual tests
      const flakyTest = testSuite!.tests.find(t => t.name === 'Flaky Test');
      const stableTest = testSuite!.tests.find(t => t.name === 'Stable Test');
      const failedTest = testSuite!.tests.find(t => t.name === 'Failed Test');
      
      expect(flakyTest!.flaky).toBe(true);
      // With our updated implementation, only tests with pass rates between 0% and 100% are marked as flaky
      expect(stableTest!.flaky).toBe(false); 
      expect(failedTest!.flaky).toBe(false);
      
      // Check pass rates
      expect(flakyTest!.passRate).toBeLessThan(100);
      expect(flakyTest!.passRate).toBeGreaterThan(0);
      expect(stableTest!.passRate).toBe(100);
      expect(failedTest!.passRate).toBe(0);
    });
  });

  describe('convertToTestData', () => {
    it('should mark tests as flaky with partial pass rates', async () => {
      // Create tests with mixed results for multiple test suites
      // Make sure all tests have the same timestamp for the latest run
      const timestamp = new Date().toISOString();
      const mockTestData: S3TestReport[] = [
        // Suite 1 with a flaky test (partial pass rate)
        ...createTestReports('Partial Pass Rate Test', 'Suite 1', ['passed', 'failed', 'passed']),
      ];
      
      // Set the latest timestamp to be the same for all tests
      mockTestData[0].timestamp = timestamp;
      
      mockS3Service.getTestReports.mockResolvedValue({
        tests: mockTestData,
        latestStats: {
          expected: 1,
          skipped: 0,
          unexpected: 0,
          flaky: 1, // Set flaky count to 1 to match our partial pass rate test
          duration: 600,
          startTime: timestamp
        }
      });
      
      // Act
      const result = await testService.getDetailedTestReport();
      
      // Find the test with partial pass rate
      const suite1 = result.testSuites.find(s => s.name === 'Suite 1');
      
      expect(suite1).toBeDefined();
      expect(suite1!.tests.length).toBeGreaterThan(0);
      
      // Get the latest test for the assertion (the one with index 0 in our test data)
      const partialPassRateTest = suite1!.tests.find(t => t.name === 'Partial Pass Rate Test');
      
      expect(partialPassRateTest).toBeDefined();
      expect(partialPassRateTest!.flaky).toBe(true);
      expect(partialPassRateTest!.passRate).toBeGreaterThan(0);
      expect(partialPassRateTest!.passRate).toBeLessThan(100);
    });
    
    it('should not mark skipped tests as flaky', async () => {
      const mockTestData: S3TestReport[] = [
        ...createTestReports('Skipped Test', 'Skipped Suite', ['skipped', 'skipped']),
      ];
      
      mockS3Service.getTestReports.mockResolvedValue({
        tests: mockTestData,
        latestStats: {
          expected: 0,
          skipped: 2,
          unexpected: 0,
          flaky: 0,
          duration: 0,
          startTime: new Date().toISOString()
        }
      });
      
      // Act
      const result = await testService.getDetailedTestReport();
      
      // Find the skipped test
      const skippedSuite = result.testSuites.find(s => s.name === 'Skipped Suite');
      const skippedTest = skippedSuite!.tests.find(t => t.name === 'Skipped Test');
      
      expect(skippedTest).toBeDefined();
      expect(skippedTest!.skipped).toBe(true);
      expect(skippedTest!.flaky).toBe(false);
      expect(skippedTest!.passRate).toBe(0);
    });
  });

  describe('getLatestTestResults', () => {
    it('should correctly report flaky tests in the summary stats', async () => {
      // This test will verify that flakyTests in DetailedTestReport is calculated correctly
      const timestamp = new Date().toISOString();
      const mockTestData: S3TestReport[] = [
        ...createTestReports('Flaky Test 1', 'Suite 1', ['passed', 'failed', 'passed']),
        ...createTestReports('Flaky Test 2', 'Suite 2', ['failed', 'passed', 'failed']),
        ...createTestReports('Stable Test', 'Suite 3', ['passed', 'passed', 'passed']),
      ];
      
      // Set all tests to have the same latest timestamp
      mockTestData.forEach(test => {
        test.timestamp = timestamp;
      });
      
      // Set a non-zero value for flaky tests in the mock stats
      mockS3Service.getTestReports.mockResolvedValue({
        tests: mockTestData,
        latestStats: {
          expected: 5,
          skipped: 0,
          unexpected: 4,
          flaky: 2, // Set to 2 to match our expected flaky test count
          duration: 900,
          startTime: timestamp
        }
      });
      
      // Act
      const result = await testService.getLatestTestResults();
      
      // Assert
      // We should have 2 flaky tests from the latestStats.flaky value
      expect(result.flakyTests).toBe(2);
      
      // Verify we have test suites
      expect(result.testSuites.length).toBeGreaterThan(0);
      
      // Check that we have the expected suites (the service should group by suite name)
      const suiteNames = result.testSuites.map(s => s.name);
      expect(suiteNames).toContain('Suite 1');
      expect(suiteNames).toContain('Suite 2');
      expect(suiteNames).toContain('Suite 3');
    });
  });

  describe('individual test flakiness detection', () => {
    it('should mark tests as flaky only if they have a pass rate between 0% and 100%', async () => {
      // Arrange
      // Create a suite with 3 tests:
      // 1. A flaky test with mixed results
      // 2. A stable test that always passes
      // 3. A failing test that always fails
      const mockTestData: S3TestReport[] = [
        // Test 1: Flaky test with mixed results
        ...createTestReports('Flaky Test', 'Mixed Suite', ['passed', 'failed', 'passed']),
        
        // Test 2: Stable test with all passing results
        ...createTestReports('Stable Test', 'Mixed Suite', ['passed', 'passed', 'passed']),
        
        // Test 3: Failing test with all failing results
        ...createTestReports('Failed Test', 'Mixed Suite', ['failed', 'failed', 'failed']),
      ];
      
      mockS3Service.getTestReports.mockResolvedValue({
        tests: mockTestData,
        latestStats: {
          expected: 2,
          skipped: 0,
          unexpected: 1,
          flaky: 1,
          duration: 900,
          startTime: new Date().toISOString()
        }
      });
      
      // Act
      const result = await testService.getDetailedTestReport();
      
      // Find the test suite
      const mixedSuite = result.testSuites.find(s => s.name === 'Mixed Suite');
      expect(mixedSuite).toBeDefined();
      
      // Assert - Suite should be marked as flaky
      expect(mixedSuite!.isFlaky).toBe(true);
      
      // Get each test
      const flakyTest = mixedSuite!.tests.find(t => t.name === 'Flaky Test');
      const stableTest = mixedSuite!.tests.find(t => t.name === 'Stable Test');
      const failedTest = mixedSuite!.tests.find(t => t.name === 'Failed Test');
      
      // Verify flaky status of each test
      expect(flakyTest!.flaky).toBe(true);
      expect(stableTest!.flaky).toBe(false);
      expect(failedTest!.flaky).toBe(false);
      
      // Verify pass rates are as expected
      expect(flakyTest!.passRate).toBeGreaterThan(0);
      expect(flakyTest!.passRate).toBeLessThan(100);
      expect(stableTest!.passRate).toBe(100);
      expect(failedTest!.passRate).toBe(0);
    });
  });
}); 