import { Request, Response, NextFunction } from 'express';
import { UnitTestService } from '../services/unitTestService';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

export class UnitTestController {
  private readonly unitTestService: UnitTestService;

  constructor() {
    this.unitTestService = new UnitTestService();
  }

  getDetailedUnitTestReport = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const report = await this.unitTestService.processUnitTestReport();
      
      // Convert Map to object for JSON serialization
      const response = {
        ...report,
        testsByTeam: Object.fromEntries(report.testsByTeam),
        featureCodeMapping: Object.fromEntries(report.featureCodeMapping)
      };
      
      res.json(response);
    } catch (error) {
      logger.error('Error in getDetailedUnitTestReport:', error);
      next(new AppError(
        'Failed to get detailed unit test report',
        500,
        'UnitTestController',
        error instanceof Error ? error : undefined
      ));
    }
  };

  getFeatureOwnership = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const featureOwnership = await this.unitTestService.getAllFeatureOwnership();
      res.json(featureOwnership);
    } catch (error) {
      logger.error('Error in getFeatureOwnership:', error);
      next(new AppError(
        'Failed to fetch feature ownership data',
        500,
        'UnitTestController',
        error instanceof Error ? error : undefined
      ));
    }
  };

  getTeamByFeatureCode = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { featureCode } = req.params;
      
      if (!featureCode) {
        next(new AppError('Feature code is required', 400, 'UnitTestController'));
        return;
      }

      const team = await this.unitTestService.getTeamByFeatureCode(featureCode);
      
      if (!team) {
        return res.status(404).json({ error: 'Team not found for feature code' });
      }

      res.json({ featureCode, team });
    } catch (error) {
      logger.error('Error in getTeamByFeatureCode:', error);
      next(new AppError(
        'Failed to get team by feature code',
        500,
        'UnitTestController',
        error instanceof Error ? error : undefined
      ));
    }
  };
} 