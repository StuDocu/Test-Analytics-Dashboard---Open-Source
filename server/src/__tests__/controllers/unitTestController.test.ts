
import { Request, Response } from 'express';
import { UnitTestService } from '../../services/unitTestService';
import { UnitTestController } from '../../controllers/unitTestController';

// Mock the UnitTestService
jest.mock('../../services/unitTestService');

describe('Unit Test Controller', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let unitTestController: UnitTestController;
  let mockUnitTestService: jest.Mocked<UnitTestService>;
  let nextFunction: jest.Mock;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Create request and response objects
    req = {};
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    } as unknown as Partial<Response>;
    nextFunction = jest.fn();
    
    // Create mock service
    mockUnitTestService = new UnitTestService() as jest.Mocked<UnitTestService>;
    
    // Create controller with mocked service
    unitTestController = new UnitTestController();
    (unitTestController as any).unitTestService = mockUnitTestService;
  });

  describe('getDetailedUnitTestReport', () => {
    it('should return processed unit test report', async () => {
      const mockReport = {
        totalTests: 100,
        passedTests: 90,
        failedTests: 5,
        skippedTests: 5,
        totalDuration: 1000,
        successRate: 90,
        overallStability: 85,
        averageDurationPerTest: 10,
        lastRunTime: '2024-01-01T00:00:00Z',
        flakyTests: 2,
        testSuites: [],
        testsByTeam: new Map(),
        testsWithoutTeam: [],
        featureCodeMapping: new Map(),
        teams: []
      };

      mockUnitTestService.processUnitTestReport.mockResolvedValue(mockReport);

      await unitTestController.getDetailedUnitTestReport(req as Request, res as Response, nextFunction);

      expect(mockUnitTestService.processUnitTestReport).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        ...mockReport,
        testsByTeam: {},
        featureCodeMapping: {}
      });
    });

    it('should handle errors and call next with AppError', async () => {
      const error = new Error('Test error');
      mockUnitTestService.processUnitTestReport.mockRejectedValue(error);

      await unitTestController.getDetailedUnitTestReport(req as Request, res as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Failed to get detailed unit test report',
          statusCode: 500,
          source: 'UnitTestController'
        })
      );
    });
  });

  describe('getFeatureOwnership', () => {
    it('should return feature ownership data', async () => {
      const mockOwnershipData = [
        { featureId: 'FTR-123', team: 'Team A' },
        { featureId: 'FTR-456', team: 'Team B' }
      ];

      mockUnitTestService.getAllFeatureOwnership.mockResolvedValue(mockOwnershipData);

      await unitTestController.getFeatureOwnership(req as Request, res as Response, nextFunction);

      expect(mockUnitTestService.getAllFeatureOwnership).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(mockOwnershipData);
    });

    it('should handle errors and call next with AppError', async () => {
      const error = new Error('Test error');
      mockUnitTestService.getAllFeatureOwnership.mockRejectedValue(error);

      await unitTestController.getFeatureOwnership(req as Request, res as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Failed to fetch feature ownership data',
          statusCode: 500,
          source: 'UnitTestController'
        })
      );
    });
  });

  describe('getTeamByFeatureCode', () => {
    it('should return team for valid feature code', async () => {
      req.params = { featureCode: 'FTR-123' };
      mockUnitTestService.getTeamByFeatureCode.mockResolvedValue('Team A');

      await unitTestController.getTeamByFeatureCode(req as Request, res as Response, nextFunction);

      expect(mockUnitTestService.getTeamByFeatureCode).toHaveBeenCalledWith('FTR-123');
      expect(res.json).toHaveBeenCalledWith({ featureCode: 'FTR-123', team: 'Team A' });
    });

    it('should return Unassigned when no team found (consistent with other services)', async () => {
      req.params = { featureCode: 'FTR-999' };
      mockUnitTestService.getTeamByFeatureCode.mockResolvedValue('Unassigned');

      await unitTestController.getTeamByFeatureCode(req as Request, res as Response, nextFunction);

      expect(mockUnitTestService.getTeamByFeatureCode).toHaveBeenCalledWith('FTR-999');
      expect(res.json).toHaveBeenCalledWith({ featureCode: 'FTR-999', team: 'Unassigned' });
    });

    it('should throw AppError when feature code is missing', async () => {
      req.params = {};

      await unitTestController.getTeamByFeatureCode(req as Request, res as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Feature code is required',
          statusCode: 400,
          source: 'UnitTestController'
        })
      );
    });

    it('should handle errors and call next with AppError', async () => {
      req.params = { featureCode: 'FTR-123' };
      const error = new Error('Test error');
      mockUnitTestService.getTeamByFeatureCode.mockRejectedValue(error);

      await unitTestController.getTeamByFeatureCode(req as Request, res as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Failed to get team by feature code',
          statusCode: 500,
          source: 'UnitTestController'
        })
      );
    });
  });
}); 