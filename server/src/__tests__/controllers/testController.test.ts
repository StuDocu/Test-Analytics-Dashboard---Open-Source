
import { Request, Response } from 'express';
import { TestService } from '../../services/testService';
import { SonarQubeService } from '../../services/sonarQubeService';
import { TestController } from '../../controllers/testController';
import { AppError } from '../../middleware/errorHandler';

// Mock the TestService and SonarQubeService
jest.mock('../../services/testService');
jest.mock('../../services/sonarQubeService');

describe('Test Controller', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let testController: TestController;
  let mockTestService: jest.Mocked<TestService>;
  let mockSonarQubeService: jest.Mocked<SonarQubeService>;
  let nextFunction: jest.Mock;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Set up environment variables for CI compatibility
    process.env.AWS_PLAYWRIGHT_BUCKET_NAME = 'test-bucket';
    process.env.GOOGLE_SPREADSHEET_ID = 'test-spreadsheet-id';
    
    // Create request and response objects
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn()
    } as unknown as Response;
    
    // Create a mock next function
    nextFunction = jest.fn();
    
    // Setup the service mocks
    mockTestService = {
      getDetailedTestReport: jest.fn()
    } as unknown as jest.Mocked<TestService>;
    
    mockSonarQubeService = {
      getUnitTestMetrics: jest.fn()
    } as unknown as jest.Mocked<SonarQubeService>;
    
    // Mock the service constructors
    (TestService as jest.Mock).mockImplementation(() => mockTestService);
    (SonarQubeService as jest.Mock).mockImplementation(() => mockSonarQubeService);
    
    // Initialize controller
    testController = new TestController();
  });

  afterEach(() => {
    delete process.env.AWS_PLAYWRIGHT_BUCKET_NAME;
    delete process.env.GOOGLE_SPREADSHEET_ID;
  });

  describe('getDetailedTestReport', () => {
    it('should return a detailed test report', async () => {
      // Arrange
      const mockTestReport = {
        totalTests: 10,
        passedTests: 8,
        failedTests: 1,
        skippedTests: 1,
        flakyTests: 0,
        testSuites: [],
        testDurations: [],
        overallSuccessRate: 80,
        overallStability: 100,
        overallExecutionTime: 1000,
        averageDurationPerTest: 100,
        lastRunTime: new Date().toISOString()
      };
      
      mockTestService.getDetailedTestReport.mockResolvedValue(mockTestReport);
      
      // Act
      await testController.getDetailedTestReport(req as Request, res as Response, nextFunction);
      
      // Assert
      expect(mockTestService.getDetailedTestReport).toHaveBeenCalledTimes(1);
      expect(res.json).toHaveBeenCalledWith(mockTestReport);
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should handle errors correctly', async () => {
      // Arrange
      const mockError = new AppError('Failed to fetch test report', 500, 'TestService');
      mockTestService.getDetailedTestReport.mockRejectedValue(mockError);
      
      // Act
      await testController.getDetailedTestReport(req as Request, res as Response, nextFunction);
      
      // Assert
      expect(mockTestService.getDetailedTestReport).toHaveBeenCalledTimes(1);
      expect(nextFunction).toHaveBeenCalledWith(mockError);
      expect(res.json).not.toHaveBeenCalled();
    });
    
    it('should pass errors to the next function', async () => {
      // Arrange
      const regularError = new Error('Regular error');
      mockTestService.getDetailedTestReport.mockRejectedValue(regularError);
      
      // Act
      await testController.getDetailedTestReport(req as Request, res as Response, nextFunction);
      
      // Assert
      expect(mockTestService.getDetailedTestReport).toHaveBeenCalledTimes(1);
      expect(nextFunction).toHaveBeenCalledWith(regularError);
      expect(res.json).not.toHaveBeenCalled();
    });
  });

  describe('getSonarTestReport', () => {
    it('should return SonarQube metrics', async () => {
      // Arrange
      const mockSonarReport = {
        unitTests: 120,
        unitTestCoverage: 85.5,
        unitTestSuccessDensity: 98.2
      };
      
      mockSonarQubeService.getUnitTestMetrics.mockResolvedValue(mockSonarReport);
      
      // Act
      await testController.getSonarTestReport(req as Request, res as Response, nextFunction);
      
      // Assert
      expect(mockSonarQubeService.getUnitTestMetrics).toHaveBeenCalledTimes(1);
      expect(res.json).toHaveBeenCalledWith(mockSonarReport);
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should handle errors from SonarQube service', async () => {
      // Arrange
      const sonarError = new Error('SonarQube API error');
      mockSonarQubeService.getUnitTestMetrics.mockRejectedValue(sonarError);
      
      // Act
      await testController.getSonarTestReport(req as Request, res as Response, nextFunction);
      
      // Assert
      expect(mockSonarQubeService.getUnitTestMetrics).toHaveBeenCalledTimes(1);
      expect(nextFunction).toHaveBeenCalledWith(sonarError);
      expect(res.json).not.toHaveBeenCalled();
    });
  });
}); 