import express from 'express';
import * as customerController from '../controllers/customerController.js';
import { verifyToken, checkRole } from '../middlewares/auth.js';

const router = express.Router();

router.use(verifyToken);

router.get('/', customerController.getAllCustomers);
router.get('/:id', customerController.getCustomer);
router.post('/', customerController.createCustomer);
router.put('/:id', customerController.updateCustomer);
router.delete('/:id', checkRole('admin'), customerController.deleteCustomer);

export default router;
