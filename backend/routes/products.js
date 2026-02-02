import express from 'express';
import * as productController from '../controllers/productController.js';
import { verifyToken, checkRole } from '../middlewares/auth.js';

const router = express.Router();

router.use(verifyToken);

router.get('/', productController.getAllProducts);
router.get('/low-stock', productController.getLowStockProducts);
router.get('/:id', productController.getProduct);
router.post('/', productController.createProduct);
router.put('/:id', productController.updateProduct);
router.delete('/:id', checkRole('admin'), productController.deleteProduct);

export default router;
