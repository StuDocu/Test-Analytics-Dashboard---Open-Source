import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

export interface SonarQubeMetrics {
  unitTests: number;
  unitTestCoverage: number;
  unitTestSuccessDensity: number;
}

export class SonarQubeService {
  private sonarQubeUrl: string;
  private sonarQubeToken: string;
  private projectKey: string;

  constructor() {
    this.sonarQubeUrl = process.env.SONAR_URL || '';
    this.sonarQubeToken = process.env.SONAR_TOKEN || '';
    this.projectKey = process.env.SONAR_PROJECT_KEY || '';

    if (!this.sonarQubeUrl || !this.sonarQubeToken || !this.projectKey) {
      logger.log('SonarQube configuration missing. Unit test metrics will not be available.');
    }
  }

  async getUnitTestMetrics(): Promise<SonarQubeMetrics> {
    try {
      if (!this.sonarQubeUrl || !this.sonarQubeToken || !this.projectKey) {
        throw new AppError(
          'SonarQube configuration missing',
          500,
          'SonarQubeService.getUnitTestMetrics'
        );
      }

      const response = await fetch(
        `${this.sonarQubeUrl}/api/measures/component?component=${this.projectKey}&metricKeys=tests,test_success_density`,
        {
          headers: {
            'Authorization': `Bearer ${this.sonarQubeToken}`
          }
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new AppError(
          `SonarQube API error: ${errorData.errors?.[0]?.msg || response.statusText}`,
          response.status,
          'SonarQubeService.getUnitTestMetrics'
        );
      }

      const data = await response.json();
      const measures = data.component?.measures || [];

      const metrics: SonarQubeMetrics = {
        unitTests: 0,
        unitTestCoverage: 0,
        unitTestSuccessDensity: 0
      };

      measures.forEach((measure: { metric: string; value: string }) => {
        switch (measure.metric) {
          case 'tests':
            metrics.unitTests = parseInt(measure.value, 10);
            break;
          case 'test_coverage':
            metrics.unitTestCoverage = parseFloat(measure.value);
            break;
          case 'test_success_density':
            metrics.unitTestSuccessDensity = parseFloat(measure.value);
            break;
        }
      });

      return metrics;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(
        `Failed to fetch SonarQube metrics: ${error instanceof Error ? error.message : 'Unknown error'}`,
        500,
        'SonarQubeService.getUnitTestMetrics'
      );
    }
  }
} 