import express from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

router.use(verifyToken);
router.get('/', getDashboardStats);

export default router;
