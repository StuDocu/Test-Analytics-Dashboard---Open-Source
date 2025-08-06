import { Router } from 'express';
import { TestController } from '../controllers/testController';

const router = Router();
const testController = new TestController();


// GET /api/reports/detailed
router.get('/reports/detailed', testController.getDetailedTestReport.bind(testController));
router.get('/reports/sonar', (req, res, next) => testController.getSonarTestReport(req, res, next));
router.get('/reports/integration', (req, res, next) => testController.getIntegrationTestReport(req, res, next));

export default router; 