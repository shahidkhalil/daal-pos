import { db } from '../firebase.js';
import * as invoiceService from '../services/invoiceService.js';

export const getAllPayments = async (req, res) => {
  try {
    const payments = await db
      .collection('payments')
      .orderBy('created_at', 'desc')
      .get();

    const paymentsData = payments.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(paymentsData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getPaymentsByCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;
    const payments = await db
      .collection('payments')
      .where('customer_id', '==', customerId)
      .orderBy('created_at', 'desc')
      .get();

    const paymentsData = payments.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(paymentsData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
