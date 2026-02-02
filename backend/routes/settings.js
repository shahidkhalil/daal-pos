import express from 'express';
import * as settingsController from '../controllers/settingsController.js';
import { verifyToken, checkRole } from '../middlewares/auth.js';

const router = express.Router();

router.use(verifyToken);
router.get('/', settingsController.getSettings);
router.put('/', checkRole('admin'), settingsController.updateSettings);

export default router;
