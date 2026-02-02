import { db } from '../firebase.js';
import admin from 'firebase-admin';
import { createDocument, getDocument, updateDocument, getAllDocuments, queryDocuments } from './firestoreService.js';
import { updateCustomerBalance, checkCreditLimit } from './customerService.js';
import { updateStock } from './productService.js';

export const createInvoice = async (invoiceData) => {
  const { customer_id, items, discount = 0, tax = 0 } = invoiceData;

  // Check credit limit
  const totalAmount = calculateTotal(items, discount, tax);
  const creditCheck = await checkCreditLimit(customer_id, totalAmount);
  if (!creditCheck.allowed) {
    throw new Error(creditCheck.reason);
  }

  // Check stock availability
  for (const item of items) {
    const product = await getDocument('products', item.product_id);
    if (!product) {
      throw new Error(`Product ${item.product_id} not found`);
    }
    if ((product.stock_qty || 0) < item.quantity) {
      throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stock_qty}`);
    }
  }

  // Get next invoice number
  const invoiceNumber = await getNextInvoiceNumber();

  // Create invoice
  const invoice = {
    invoice_number: invoiceNumber,
    customer_id,
    items: items.map(item => ({
      product_id: item.product_id,
      quantity: parseFloat(item.quantity),
      price: parseFloat(item.price),
      total: parseFloat(item.quantity) * parseFloat(item.price),
    })),
    subtotal: calculateSubtotal(items),
    discount: parseFloat(discount),
    tax: parseFloat(tax),
    total_amount: totalAmount,
    paid_amount: 0,
    status: 'unpaid',
    created_at: admin.firestore.Timestamp.now(),
    updated_at: admin.firestore.Timestamp.now(),
  };

  const invoiceId = await createDocument('invoices', invoice);

  // Update stock
  for (const item of items) {
    await updateStock(item.product_id, item.quantity, 'subtract');
  }

  // Update customer balance
  await updateCustomerBalance(customer_id, totalAmount);

  return invoiceId;
};

export const getInvoice = async (id) => {
  const invoice = await getDocument('invoices', id);
  if (invoice) {
    // Populate product details
    const itemsWithProducts = await Promise.all(
      invoice.items.map(async (item) => {
        const product = await getDocument('products', item.product_id);
        return {
          ...item,
          product_name: product?.name || 'Unknown',
          product_unit: product?.unit || '',
        };
      })
    );
    return { ...invoice, items: itemsWithProducts };
  }
  return null;
};

export const updateInvoice = async (id, invoiceData) => {
  await updateDocument('invoices', id, invoiceData);
};

export const getAllInvoices = async () => {
  return await getAllDocuments('invoices', 'created_at', 'desc');
};

export const getInvoicesByCustomer = async (customerId) => {
  return await queryDocuments('invoices', 'customer_id', '==', customerId);
};

export const recordPayment = async (paymentData) => {
  const { invoice_id, customer_id, amount, payment_date, method } = paymentData;

  const invoice = await getInvoice(invoice_id);
  if (!invoice) {
    throw new Error('Invoice not found');
  }

  const paymentAmount = parseFloat(amount);
  const newPaidAmount = (invoice.paid_amount || 0) + paymentAmount;
  const totalAmount = invoice.total_amount || 0;

  let status = 'unpaid';
  if (newPaidAmount >= totalAmount) {
    status = 'paid';
  } else if (newPaidAmount > 0) {
    status = 'partially_paid';
  }

  // Update invoice
  await updateInvoice(invoice_id, {
    paid_amount: newPaidAmount,
    status,
  });

  // Record payment
  const payment = {
    invoice_id,
    customer_id,
    amount: paymentAmount,
    payment_date: payment_date 
      ? admin.firestore.Timestamp.fromDate(new Date(payment_date))
      : admin.firestore.Timestamp.now(),
    method: method || 'cash',
    created_at: admin.firestore.Timestamp.now(),
  };
  const paymentId = await createDocument('payments', payment);

  // Update customer balance (reduce outstanding)
  await updateCustomerBalance(customer_id, -paymentAmount);

  return paymentId;
};

export const getNextInvoiceNumber = async () => {
  const invoices = await getAllInvoices();
  if (invoices.length === 0) {
    return 'INV-0001';
  }

  const numbers = invoices
    .map(inv => inv.invoice_number)
    .filter(num => num && num.startsWith('INV-'))
    .map(num => parseInt(num.split('-')[1]) || 0);

  const maxNumber = Math.max(...numbers, 0);
  const nextNumber = String(maxNumber + 1).padStart(4, '0');
  return `INV-${nextNumber}`;
};

const calculateSubtotal = (items) => {
  return items.reduce((sum, item) => {
    return sum + (parseFloat(item.quantity) * parseFloat(item.price));
  }, 0);
};

const calculateTotal = (items, discount, tax) => {
  const subtotal = calculateSubtotal(items);
  const discountAmount = (subtotal * parseFloat(discount)) / 100;
  const afterDiscount = subtotal - discountAmount;
  const taxAmount = (afterDiscount * parseFloat(tax)) / 100;
  return afterDiscount + taxAmount;
};

export const getSalesReport = async (startDate, endDate) => {
  const invoices = await getAllInvoices();
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  return invoices.filter(inv => {
    let invDate;
    if (inv.created_at?.toDate) {
      invDate = inv.created_at.toDate();
    } else if (inv.created_at?.seconds) {
      invDate = new Date(inv.created_at.seconds * 1000);
    } else {
      invDate = new Date(inv.created_at);
    }
    return invDate >= start && invDate <= end;
  });
};

export const getOutstandingInvoices = async () => {
  const invoices = await getAllInvoices();
  return invoices.filter(inv => {
    const total = inv.total_amount || 0;
    const paid = inv.paid_amount || 0;
    return total > paid;
  });
};

export const getAgingReport = async () => {
  const outstanding = await getOutstandingInvoices();
  const now = new Date();

  return outstanding.map(inv => {
    let invDate;
    if (inv.created_at?.toDate) {
      invDate = inv.created_at.toDate();
    } else if (inv.created_at?.seconds) {
      invDate = new Date(inv.created_at.seconds * 1000);
    } else {
      invDate = new Date(inv.created_at);
    }
    
    const daysDiff = Math.floor((now - invDate) / (1000 * 60 * 60 * 24));
    const outstandingAmount = (inv.total_amount || 0) - (inv.paid_amount || 0);

    let ageCategory = '0-30';
    if (daysDiff > 60) ageCategory = '60+';
    else if (daysDiff > 30) ageCategory = '31-60';

    return {
      ...inv,
      days_old: daysDiff,
      age_category: ageCategory,
      outstanding_amount: outstandingAmount,
    };
  });
};
