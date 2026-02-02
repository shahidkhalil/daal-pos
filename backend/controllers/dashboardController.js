import { db } from '../firebase.js';
import * as invoiceService from '../services/invoiceService.js';
import * as productService from '../services/productService.js';
import * as customerService from '../services/customerService.js';

export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    // Get all invoices
    const allInvoices = await invoiceService.getAllInvoices();

    // Today's sales
    const todaySales = allInvoices
      .filter(inv => {
        const invDate = inv.created_at?.toDate ? inv.created_at.toDate() : new Date(inv.created_at);
        return invDate >= todayStart;
      })
      .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

    // Monthly sales
    const monthlySales = allInvoices
      .filter(inv => {
        const invDate = inv.created_at?.toDate ? inv.created_at.toDate() : new Date(inv.created_at);
        return invDate >= monthStart;
      })
      .reduce((sum, inv) => sum + (inv.total_amount || 0), 0);

    // Total outstanding
    const outstandingInvoices = await invoiceService.getOutstandingInvoices();
    const totalOutstanding = outstandingInvoices.reduce((sum, inv) => {
      return sum + ((inv.total_amount || 0) - (inv.paid_amount || 0));
    }, 0);

    // Low stock alerts
    const lowStockProducts = await productService.getLowStockProducts();

    // Top selling products
    const productSales = {};
    allInvoices.forEach(inv => {
      inv.items?.forEach(item => {
        const productId = item.product_id;
        if (!productSales[productId]) {
          productSales[productId] = { id: productId, quantity: 0, revenue: 0 };
        }
        productSales[productId].quantity += item.quantity || 0;
        productSales[productId].revenue += item.total || 0;
      });
    });

    const topSelling = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Populate product names
    const topSellingWithNames = await Promise.all(
      topSelling.map(async (item) => {
        const product = await productService.getProduct(item.id);
        return {
          ...item,
          name: product?.name || 'Unknown',
        };
      })
    );

    // Recent invoices
    const recentInvoices = allInvoices.slice(0, 10);

    // Recent payments
    const payments = await db.collection('payments')
      .orderBy('created_at', 'desc')
      .limit(10)
      .get();
    const recentPayments = payments.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({
      todaySales,
      monthlySales,
      totalOutstanding,
      lowStockCount: lowStockProducts.length,
      lowStockProducts: lowStockProducts.slice(0, 5),
      topSelling: topSellingWithNames,
      recentInvoices,
      recentPayments,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: error.message });
  }
};
