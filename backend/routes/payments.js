import express from 'express';
import * as paymentController from '../controllers/paymentController.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

router.use(verifyToken);

router.get('/', paymentController.getAllPayments);
router.get('/customer/:customerId', paymentController.getPaymentsByCustomer);

export default router;
