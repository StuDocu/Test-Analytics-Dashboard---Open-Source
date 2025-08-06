import { Router } from 'express';
import { PhpReportController } from '../controllers/phpReportController';

const router = Router();
const phpReportController = new PhpReportController();

// GET /api/reports/php-xml
router.get('/php-xml', (req, res, next) => phpReportController.getPhpXmlTestReport(req, res, next));

export default router; 