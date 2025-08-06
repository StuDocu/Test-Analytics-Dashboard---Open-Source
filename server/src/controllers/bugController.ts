import { Request, Response, NextFunction } from 'express';
import { BugService } from '../services/bugService';
import { AppError } from '../utils/AppError';

export class BugController {
  private bugService: BugService;

  constructor() {
    this.bugService = new BugService();
  }

  getBugs = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bugs = await this.bugService.getAllBugs();
      if (!bugs.success) {
        throw new AppError('Failed to fetch bugs', 500, 'BugController.getBugs', bugs.error);
      }
      res.json(bugs.value);
    } catch (error) {
      next(error);
    }
  };
} 