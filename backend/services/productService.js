import { createDocument, getDocument, updateDocument, deleteDocument, getAllDocuments } from './firestoreService.js';

export const createProduct = async (productData) => {
  const product = {
    ...productData,
    stock_qty: parseFloat(productData.stock_qty || 0),
    purchase_price: parseFloat(productData.purchase_price || 0),
    sale_price: parseFloat(productData.sale_price || 0),
    low_stock_threshold: parseFloat(productData.low_stock_threshold || 10),
  };
  const id = await createDocument('products', product);
  return id;
};

export const getProduct = async (id) => {
  return await getDocument('products', id);
};

export const updateProduct = async (id, productData) => {
  await updateDocument('products', id, productData);
};

export const deleteProduct = async (id) => {
  await deleteDocument('products', id);
};

export const getAllProducts = async () => {
  return await getAllDocuments('products', 'name', 'asc');
};

export const updateStock = async (productId, quantity, operation = 'subtract') => {
  const product = await getProduct(productId);
  if (product) {
    const currentStock = product.stock_qty || 0;
    const newStock = operation === 'subtract' 
      ? currentStock - quantity 
      : currentStock + quantity;
    
    await updateDocument('products', productId, { stock_qty: Math.max(0, newStock) });
    return newStock;
  }
  return null;
};

export const getLowStockProducts = async () => {
  const products = await getAllProducts();
  return products.filter(
    p => (p.stock_qty || 0) <= (p.low_stock_threshold || 10)
  );
};
