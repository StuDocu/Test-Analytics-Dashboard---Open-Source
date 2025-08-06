import { Request, Response, NextFunction } from 'express';
import { TestService } from '../services/testService';
import { SonarQubeService } from '../services/sonarQubeService';
import { IntegrationTestService } from '../services/integrationTestService';

export class TestController {
  private testService: TestService;
  private sonarQubeService: SonarQubeService;
  private integrationTestService: IntegrationTestService;
  
  constructor() {
    this.testService = new TestService();
    this.sonarQubeService = new SonarQubeService();
    this.integrationTestService = new IntegrationTestService();
  }


  async getDetailedTestReport(req: Request, res: Response, next: NextFunction) {
    try {
      const detailedReport = await this.testService.getDetailedTestReport();
      res.json(detailedReport);
    } catch (error) {
      next(error);
    }
  }

  async getSonarTestReport(req: Request, res: Response, next: NextFunction) {
    try {
      const sonarReport = await this.sonarQubeService.getUnitTestMetrics();
      res.json(sonarReport);
    } catch (error) {
      next(error);
    }
  }
  
  async getIntegrationTestReport(req: Request, res: Response, next: NextFunction) {
    try {
      const integrationReport = await this.integrationTestService.getDetailedIntegrationTestReport();
      res.json(integrationReport);
    } catch (error) {
      next(error);
    }
  }
} 