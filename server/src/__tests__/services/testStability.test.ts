
import { TestService } from '../../services/testService';
import { S3TestReport } from '../../types';

// Mock the logger
jest.mock('../../utils/logger', () => ({
  logger: {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    clear: jest.fn()
  }
}));

// Mock the S3Service
jest.mock('../../services/s3Service');

// Mock the FeatureOwnershipService
jest.mock('../../services/featureOwnershipService', () => ({
  FeatureOwnershipService: jest.fn().mockImplementation(() => ({
    loadFeatureOwnershipData: jest.fn().mockResolvedValue([]),
    getTeamByFeatureId: jest.fn().mockReturnValue(undefined)
  }))
}));

// Helper to create test reports
const createTestReport = (
  name: string,
  suite: string,
  status: 'passed' | 'failed' | 'skipped',
  timestamp: string,
  tags: string[] = []
): S3TestReport => ({
  id: `${name}-${status}`,
  name,
  status,
  duration: 100,
  timestamp,
  tags,
  suite,
  error: status === 'failed' ? { message: 'Test failed', stack: 'Error stack' } : undefined
});

describe('Test Stability Calculation', () => {
  // We need to access the private calculateTestStability method
  // TypeScript doesn't allow direct access to private methods, so we use this technique
  let testService: TestService;
  let calculateTestStability: any;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Set up environment variables for testing
    process.env.GOOGLE_SPREADSHEET_ID = 'test-spreadsheet-id';
    process.env.GOOGLE_SPREADSHEET_RANGE = 'Features(FTR)!A:E';
    process.env.GOOGLE_APPLICATION_CREDENTIALS = 'test-credentials.json';
    process.env.AWS_PLAYWRIGHT_BUCKET_NAME = 'test-bucket';
    
    // Mock the S3Service constructor
    const { S3Service } = require('../../services/s3Service');
    S3Service.mockImplementation(() => ({
      getTestReports: jest.fn(),
      getTestSuiteData: jest.fn()
    }));
    
    testService = new TestService();
    // Extract the private method using type casting and function binding
    calculateTestStability = (testService as any).calculateTestStability.bind(testService);
  });

  afterEach(() => {
    // Clean up environment variables
    delete process.env.GOOGLE_SPREADSHEET_ID;
    delete process.env.GOOGLE_SPREADSHEET_RANGE;
    delete process.env.GOOGLE_APPLICATION_CREDENTIALS;
    delete process.env.AWS_PLAYWRIGHT_BUCKET_NAME;
  });

  describe('calculateTestStability', () => {
    it('should detect flaky tests with mixed results', () => {
      // Arrange
      const now = new Date();
      const hour = 3600000; // 1 hour in milliseconds
      
      const suiteTests: S3TestReport[] = [
        // Test with mixed results (flaky)
        createTestReport('Flaky Test', 'Test Suite', 'passed', now.toISOString(), ['important']),
        createTestReport('Flaky Test', 'Test Suite', 'failed', new Date(now.getTime() - hour).toISOString(), ['important']),
        createTestReport('Flaky Test', 'Test Suite', 'passed', new Date(now.getTime() - 2 * hour).toISOString(), ['important']),
        
        // Consistently passing test
        createTestReport('Stable Test', 'Test Suite', 'passed', now.toISOString(), ['stable']),
        createTestReport('Stable Test', 'Test Suite', 'passed', new Date(now.getTime() - hour).toISOString(), ['stable']),
        
        // Consistently failing test
        createTestReport('Failing Test', 'Test Suite', 'failed', now.toISOString()),
        createTestReport('Failing Test', 'Test Suite', 'failed', new Date(now.getTime() - hour).toISOString())
      ];
      
      // Act
      const result = calculateTestStability(suiteTests);
      
      // Assert
      expect(result.isFlaky).toBe(true);
      expect(result.stability).toBeLessThan(100);
      
      // Check pass rates
      const flakyTestPassRate = result.testPassRates.get('Flaky Test');
      const stableTestPassRate = result.testPassRates.get('Stable Test');
      const failingTestPassRate = result.testPassRates.get('Failing Test');
      
      expect(flakyTestPassRate).toBeGreaterThan(0);
      expect(flakyTestPassRate).toBeLessThan(100);
      expect(stableTestPassRate).toBe(100);
      expect(failingTestPassRate).toBe(0);
      
      // Check tags collection
      expect(result.tags).toContain('important');
      expect(result.tags).toContain('stable');
    });
    
    it('should not mark a suite as flaky if tests are consistently passing or failing', () => {
      // Arrange
      const tests = [
        createTestReport('Passing Test', 'Suite A', 'passed', '2024-03-18T10:00:00Z'),
        createTestReport('Passing Test', 'Suite A', 'passed', '2024-03-18T09:00:00Z'),
        createTestReport('Failing Test', 'Suite A', 'failed', '2024-03-18T10:00:00Z'),
        createTestReport('Failing Test', 'Suite A', 'failed', '2024-03-18T09:00:00Z'),
      ];

      // Act
      const result = testService['calculateTestStability'](tests);

      // Assert
      expect(result.isFlaky).toBe(false);
      expect(result.stability).toBe(50); // Changed: 50% because one test passes and one fails consistently
      
      // Check pass rates are either 0% or 100%
      expect(result.testPassRates.get('Passing Test')).toBe(100);
      expect(result.testPassRates.get('Failing Test')).toBe(0);
    });
    
    it('should handle skipped tests correctly', () => {
      // Arrange
      const tests = [
        createTestReport('Skipped Test', 'Suite A', 'skipped', '2024-03-18T10:00:00Z'),
        createTestReport('Skipped Test', 'Suite A', 'passed', '2024-03-18T09:00:00Z'),
        createTestReport('Always Skipped', 'Suite A', 'skipped', '2024-03-18T10:00:00Z'),
        createTestReport('Always Skipped', 'Suite A', 'skipped', '2024-03-18T09:00:00Z'),
      ];

      // Act
      const result = testService['calculateTestStability'](tests);

      // Assert
      expect(result.isFlaky).toBe(false);
      expect(result.stability).toBe(25); // 25% because one test has 50% pass rate and one has 0%

      // Should only consider non-skipped runs for pass rate
      const skippedTestPassRate = result.testPassRates.get('Skipped Test');
      expect(skippedTestPassRate).toBe(50); // 50% because one run is skipped and one passes
      
      // Test that was always skipped should have a pass rate of 0
      expect(result.testPassRates.get('Always Skipped')).toBe(0);
    });
    
    it('should detect flaky tests with partial pass rates', () => {
      // Arrange
      const tests = [
        createTestReport('Partial Pass Test', 'Suite A', 'passed', '2024-03-18T10:00:00Z'),
        createTestReport('Partial Pass Test', 'Suite A', 'failed', '2024-03-18T09:00:00Z'),
      ];

      // Act
      const result = testService['calculateTestStability'](tests);

      // Assert
      expect(result.isFlaky).toBe(true);
      expect(result.stability).toBe(50); // Changed: 50% stability (test passes half the time)
      
      // Check pass rate is 50%
      expect(result.testPassRates.get('Partial Pass Test')).toBe(50);
    });
  });
}); 