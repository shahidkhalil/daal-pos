import express from 'express';
import * as invoiceController from '../controllers/invoiceController.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

router.use(verifyToken);

router.get('/', invoiceController.getAllInvoices);
router.get('/outstanding', invoiceController.getOutstandingInvoices);
router.get('/aging', invoiceController.getAgingReport);
router.get('/sales-report', invoiceController.getSalesReport);
router.get('/customer/:customerId', invoiceController.getInvoicesByCustomer);
router.get('/:id', invoiceController.getInvoice);
router.post('/', invoiceController.createInvoice);
router.post('/payment', invoiceController.recordPayment);

export default router;
