// Mock API service that uses localStorage
import * as ls from './localStorage.js';

// Simulate API delay
const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

// Get current user info
const getCurrentUser = () => {
  try {
    const userStr = localStorage.getItem('daal_current_user');
    return userStr ? JSON.parse(userStr) : null;
  } catch {
    return null;
  }
};

const api = {
  get: async (url, config = {}) => {
    await delay();
    
    if (url === '/api/customers') {
      const user = getCurrentUser();
      const params = config?.params || {};
      if (params?.search) {
        return { data: ls.customerService.search(params.search, user?.id, user?.role) };
      }
      return { data: ls.customerService.getAll(user?.id, user?.role) };
    }
    
    if (url === '/api/products') {
      return { data: ls.productService.getAll() };
    }
    
    if (url === '/api/products/low-stock') {
      return { data: ls.productService.getLowStock() };
    }
    
    if (url.startsWith('/api/products/')) {
      const id = url.split('/').pop();
      return { data: ls.productService.getById(id) };
    }
    
    if (url.startsWith('/api/customers/')) {
      const user = getCurrentUser();
      const id = url.split('/').pop();
      return { data: ls.customerService.getById(id, user?.id, user?.role) };
    }
    
    if (url === '/api/orders') {
      const user = getCurrentUser();
      return { data: ls.orderService.getAll(user?.id, user?.role) };
    }
    
    if (url.startsWith('/api/orders/')) {
      const user = getCurrentUser();
      const parts = url.split('/');
      const id = parts[parts.length - 1];
      if (parts[parts.length - 1] === 'convert' && parts[parts.length - 2]) {
        // This is handled in POST
        return { data: null };
      }
      return { data: ls.orderService.getById(id, user?.id, user?.role) };
    }
    
    if (url === '/api/invoices') {
      return { data: ls.invoiceService.getAll() };
    }
    
    if (url.startsWith('/api/invoices/customer/')) {
      const customerId = url.split('/').pop();
      return { data: ls.invoiceService.getByCustomer(customerId) };
    }
    
    if (url.startsWith('/api/invoices/')) {
      const id = url.split('/').pop();
      return { data: ls.invoiceService.getById(id) };
    }
    
    if (url === '/api/invoices/outstanding') {
      const user = getCurrentUser();
      return { data: ls.invoiceService.getOutstanding(user?.id, user?.role) };
    }
    
    if (url === '/api/invoices/aging') {
      const user = getCurrentUser();
      return { data: ls.invoiceService.getAgingReport(user?.id, user?.role) };
    }
    
    if (url === '/api/invoices/sales-report') {
      const user = getCurrentUser();
      const { params } = config;
      const startDate = params?.startDate;
      const endDate = params?.endDate;
      
      // If no dates provided, return all invoices
      if (!startDate || !endDate) {
        return { data: ls.invoiceService.getAll(user?.id, user?.role) };
      }
      
      return {
        data: ls.invoiceService.getSalesReport(startDate, endDate, user?.id, user?.role),
      };
    }
    
    if (url === '/api/payments') {
      const user = getCurrentUser();
      return { data: ls.paymentService.getAll(user?.id, user?.role) };
    }
    
    if (url.startsWith('/api/payments/customer/')) {
      const user = getCurrentUser();
      const customerId = url.split('/').pop();
      return { data: ls.paymentService.getByCustomer(customerId, user?.id, user?.role) };
    }
    
    if (url === '/api/dashboard') {
      const user = getCurrentUser();
      return { data: ls.dashboardService.getStats(user?.id, user?.role) };
    }
    
    if (url === '/api/settings') {
      return { data: ls.settingsService.get() };
    }
    
    return { data: null };
  },
  
  post: async (url, data) => {
    await delay();
    
    if (url === '/api/customers') {
      const user = getCurrentUser();
      const customer = ls.customerService.create(data, user?.id, user?.role);
      return { data: customer };
    }
    
    if (url === '/api/products') {
      const product = ls.productService.create(data);
      return { data: product };
    }
    
    if (url === '/api/orders') {
      const user = getCurrentUser();
      try {
        const order = ls.orderService.create(data, user?.id, user?.role);
        return { data: order };
      } catch (error) {
        return Promise.reject({ response: { data: { error: error.message } } });
      }
    }
    
    if (url.startsWith('/api/orders/') && url.endsWith('/convert')) {
      const orderId = url.split('/')[3];
      try {
        const invoice = ls.orderService.convertToInvoice(orderId);
        return { data: invoice };
      } catch (error) {
        return Promise.reject({ response: { data: { error: error.message } } });
      }
    }
    
    if (url === '/api/invoices') {
      const user = getCurrentUser();
      try {
        const invoice = ls.invoiceService.create(data, user?.id, user?.role);
        return { data: invoice };
      } catch (error) {
        return Promise.reject({ response: { data: { error: error.message } } });
      }
    }
    
    if (url === '/api/invoices/payment') {
      try {
        const payment = ls.invoiceService.recordPayment(data);
        return { data: payment };
      } catch (error) {
        return Promise.reject({ response: { data: { error: error.message } } });
      }
    }
    
    return { data: null };
  },
  
  put: async (url, data) => {
    await delay();
    
    if (url.startsWith('/api/customers/')) {
      const user = getCurrentUser();
      const id = url.split('/').pop();
      try {
        const customer = ls.customerService.update(id, data, user?.id, user?.role);
        return { data: customer };
      } catch (error) {
        return Promise.reject({ response: { data: { error: error.message } } });
      }
    }
    
    if (url.startsWith('/api/orders/')) {
      const id = url.split('/').pop();
      if (id !== 'convert') {
        const order = ls.orderService.update(id, data);
        return { data: order };
      }
    }
    
    if (url.startsWith('/api/products/')) {
      const id = url.split('/').pop();
      const product = ls.productService.update(id, data);
      return { data: product };
    }
    
    if (url === '/api/settings') {
      ls.settingsService.update(data);
      return { data: { message: 'Settings updated' } };
    }
    
    return { data: null };
  },
  
  delete: async (url) => {
    await delay();
    
    if (url.startsWith('/api/customers/')) {
      const user = getCurrentUser();
      const id = url.split('/').pop();
      try {
        ls.customerService.delete(id, user?.id, user?.role);
        return { data: { message: 'Deleted' } };
      } catch (error) {
        return Promise.reject({ response: { data: { error: error.message } } });
      }
    }
    
    if (url.startsWith('/api/orders/')) {
      const id = url.split('/').pop();
      if (id !== 'convert') {
        ls.orderService.delete(id);
        return { data: { message: 'Deleted' } };
      }
    }
    
    if (url.startsWith('/api/products/')) {
      const id = url.split('/').pop();
      ls.productService.delete(id);
      return { data: { message: 'Deleted' } };
    }
    
    return { data: null };
  },
};

export default api;
