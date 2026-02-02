import * as invoiceService from '../services/invoiceService.js';

export const createInvoice = async (req, res) => {
  try {
    const id = await invoiceService.createInvoice(req.body);
    res.status(201).json({ id, message: 'Invoice created successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const getInvoice = async (req, res) => {
  try {
    const invoice = await invoiceService.getInvoice(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllInvoices = async (req, res) => {
  try {
    const invoices = await invoiceService.getAllInvoices();
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getInvoicesByCustomer = async (req, res) => {
  try {
    const invoices = await invoiceService.getInvoicesByCustomer(req.params.customerId);
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const recordPayment = async (req, res) => {
  try {
    const id = await invoiceService.recordPayment(req.body);
    res.status(201).json({ id, message: 'Payment recorded successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await invoiceService.getSalesReport(startDate, endDate);
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getOutstandingInvoices = async (req, res) => {
  try {
    const invoices = await invoiceService.getOutstandingInvoices();
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAgingReport = async (req, res) => {
  try {
    const report = await invoiceService.getAgingReport();
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
