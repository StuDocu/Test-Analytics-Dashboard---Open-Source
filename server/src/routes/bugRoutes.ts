import { Router } from 'express';
import { BugController } from '../controllers/bugController';

const router = Router();
const bugController = new BugController();

// GET /api/bugs
router.get('/', bugController.getBugs);

export default router; 