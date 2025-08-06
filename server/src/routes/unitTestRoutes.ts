import express from 'express';
import { UnitTestController } from '../controllers/unitTestController';

const router = express.Router();
const unitTestController = new UnitTestController();

// Get detailed unit test report
router.get('/detailed', unitTestController.getDetailedUnitTestReport);

// Get feature ownership data
router.get('/feature-ownership', unitTestController.getFeatureOwnership);

// Get team by feature code
router.get('/team/:featureCode', unitTestController.getTeamByFeatureCode);

export default router; 