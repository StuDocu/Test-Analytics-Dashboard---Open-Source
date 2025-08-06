import { Request, Response, NextFunction } from 'express';
import { PhpReportXmlService } from '../services/phpReportXmlService';

export class PhpReportController {
  private readonly phpReportXmlService: PhpReportXmlService;

  constructor() {
    this.phpReportXmlService = new PhpReportXmlService();
  }

  /**
   * Get parsed PHP XML test report with tests categorized by layer
   */
  async getPhpXmlTestReport(req: Request, res: Response, next: NextFunction) {
    try {
      // Make parallel requests for both reports instead of waiting for one to finish
      const [xmlReport, testsByLayer] = await Promise.all([
        this.phpReportXmlService.parseXmlReport(),
        this.phpReportXmlService.getTestsByLayer()
      ]);
      
      res.json({
        summary: xmlReport,
        testsByLayer
      });
    } catch (error) {
      next(error);
    }
  }
} 