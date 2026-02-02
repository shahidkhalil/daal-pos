import jsPDF from 'jspdf';
import { getProductUrduName, getCustomerUrduName } from './urduNames.js';

export const generateInvoicePDF = (invoice, customer, settings) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 20;

  // Header
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text(settings.company_name || 'Daal Distribution Company', 20, yPos);
  
  yPos += 10;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  if (settings.company_address) {
    doc.text(settings.company_address, 20, yPos);
    yPos += 5;
  }
  if (settings.company_phone) {
    doc.text(`Phone: ${settings.company_phone}`, 20, yPos);
    yPos += 5;
  }

  // Invoice Title
  yPos += 10;
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', pageWidth - 20, yPos, { align: 'right' });

  // Invoice Details
  yPos += 10;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice #: ${invoice.invoice_number}`, pageWidth - 20, yPos, { align: 'right' });
  yPos += 5;
  const invoiceDate = invoice.created_at?.toDate 
    ? invoice.created_at.toDate().toLocaleDateString()
    : new Date(invoice.created_at || new Date()).toLocaleDateString();
  doc.text(`Date: ${invoiceDate}`, pageWidth - 20, yPos, { align: 'right' });

  // Customer Details
  yPos += 10;
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 20, yPos);
  yPos += 5;
  doc.setFont('helvetica', 'normal');
  const customerUrduName = getCustomerUrduName(customer.name, customer);
  doc.text(customerUrduName, 20, yPos);
  // Also show English name if different
  if (customer.name_urdu && customer.name_urdu !== customer.name) {
    yPos += 5;
    doc.setFontSize(9);
    doc.text(`(${customer.name})`, 20, yPos);
    doc.setFontSize(10);
  }
  yPos += 5;
  if (customer.address) {
    doc.text(customer.address, 20, yPos);
    yPos += 5;
  }
  if (customer.phone) {
    doc.text(`Phone: ${customer.phone}`, 20, yPos);
  }

  // Items Table
  yPos += 15;
  const tableTop = yPos;
  
  // Table Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Item', 20, yPos);
  doc.text('Qty', 100, yPos);
  doc.text('Price', 130, yPos);
  doc.text('Total', pageWidth - 20, yPos, { align: 'right' });
  
  yPos += 8;
  doc.setDrawColor(200);
  doc.line(20, yPos, pageWidth - 20, yPos);

  // Table Rows
  doc.setFont('helvetica', 'normal');
  invoice.items?.forEach((item) => {
    yPos += 8;
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }
    
    // Use Urdu name if available, otherwise use English
    const productUrduName = item.product_name || item.product_name_english || 'Product';
    const productEnglishName = item.product_name_english || item.product_name;
    
    doc.text(productUrduName, 20, yPos);
    // Show English name below if different
    if (productEnglishName && productUrduName !== productEnglishName) {
      doc.setFontSize(8);
      doc.text(`(${productEnglishName})`, 20, yPos + 4);
      doc.setFontSize(10);
    }
    doc.text(`${item.quantity} ${item.product_unit || ''}`, 100, yPos);
    doc.text(`${settings.currency || 'PKR'} ${item.price.toFixed(2)}`, 130, yPos);
    doc.text(`${settings.currency || 'PKR'} ${item.total.toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });
  });

  // Totals
  yPos += 15;
  doc.setDrawColor(200);
  doc.line(20, yPos, pageWidth - 20, yPos);
  yPos += 10;

  doc.text('Subtotal:', pageWidth - 60, yPos, { align: 'right' });
  doc.text(`${settings.currency || 'PKR'} ${invoice.subtotal.toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });
  
  if (invoice.discount > 0) {
    yPos += 8;
    doc.text(`Discount (${invoice.discount}%):`, pageWidth - 60, yPos, { align: 'right' });
    const discountAmount = (invoice.subtotal * invoice.discount) / 100;
    doc.text(`${settings.currency || 'PKR'} ${discountAmount.toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });
  }

  if (invoice.tax > 0) {
    yPos += 8;
    doc.text(`Tax (${invoice.tax}%):`, pageWidth - 60, yPos, { align: 'right' });
    const taxAmount = ((invoice.subtotal - (invoice.subtotal * invoice.discount) / 100) * invoice.tax) / 100;
    doc.text(`${settings.currency || 'PKR'} ${taxAmount.toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });
  }

  yPos += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Total:', pageWidth - 60, yPos, { align: 'right' });
  doc.text(`${settings.currency || 'PKR'} ${invoice.total_amount.toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });

  yPos += 10;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Paid: ${settings.currency || 'PKR'} ${invoice.paid_amount.toFixed(2)}`, pageWidth - 60, yPos, { align: 'right' });
  yPos += 8;
  doc.text(`Balance: ${settings.currency || 'PKR'} ${(invoice.total_amount - invoice.paid_amount).toFixed(2)}`, pageWidth - 60, yPos, { align: 'right' });

  // Footer
  if (settings.invoice_footer) {
    yPos += 20;
    doc.setFontSize(9);
    doc.text(settings.invoice_footer, pageWidth / 2, yPos, { align: 'center' });
  }

  return doc;
};

export const generateLedgerPDF = (customer, invoices, payments, settings) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 20;

  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Customer Ledger Statement', pageWidth / 2, yPos, { align: 'center' });
  
  yPos += 10;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  const customerUrduName = getCustomerUrduName(customer.name, customer);
  doc.text(`Customer: ${customerUrduName}`, 20, yPos);
  if (customer.name_urdu && customer.name_urdu !== customer.name) {
    yPos += 5;
    doc.setFontSize(10);
    doc.text(`(${customer.name})`, 20, yPos);
    doc.setFontSize(12);
  }
  yPos += 5;
  if (customer.address) {
    doc.text(`Address: ${customer.address}`, 20, yPos);
    yPos += 5;
  }
  doc.text(`Phone: ${customer.phone || 'N/A'}`, 20, yPos);
  yPos += 5;
  doc.text(`Balance: ${settings.currency || 'PKR'} ${customer.balance.toFixed(2)}`, 20, yPos);

  yPos += 10;
  doc.setDrawColor(200);
  doc.line(20, yPos, pageWidth - 20, yPos);
  yPos += 8;

  // Transactions
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Date', 20, yPos);
  doc.text('Description', 50, yPos);
  doc.text('Debit', 120, yPos);
  doc.text('Credit', 150, yPos);
  doc.text('Balance', pageWidth - 20, yPos, { align: 'right' });

  yPos += 8;
  doc.setDrawColor(200);
  doc.line(20, yPos, pageWidth - 20, yPos);
  yPos += 5;

  doc.setFont('helvetica', 'normal');
  let runningBalance = customer.opening_balance || 0;

  // Opening Balance
  if (runningBalance !== 0) {
    doc.text('Opening Balance', 50, yPos);
    if (runningBalance > 0) {
      doc.text(`${settings.currency || 'PKR'} ${runningBalance.toFixed(2)}`, 120, yPos);
    } else {
      doc.text(`${settings.currency || 'PKR'} ${Math.abs(runningBalance).toFixed(2)}`, 150, yPos);
    }
    doc.text(`${settings.currency || 'PKR'} ${runningBalance.toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });
    yPos += 8;
  }

  // Combine and sort transactions
  const transactions = [
    ...invoices.map(inv => ({
      date: inv.created_at?.toDate || new Date(inv.created_at),
      type: 'invoice',
      description: `Invoice ${inv.invoice_number}`,
      debit: inv.total_amount,
      credit: 0,
    })),
    ...payments.map(pay => ({
      date: pay.payment_date?.toDate || new Date(pay.payment_date),
      type: 'payment',
      description: `Payment - ${pay.method}`,
      debit: 0,
      credit: pay.amount,
    })),
  ].sort((a, b) => a.date - b.date);

  transactions.forEach(trans => {
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }

    const transDate = trans.date instanceof Date ? trans.date : new Date(trans.date);
    const dateStr = transDate.toLocaleDateString();
    doc.text(dateStr, 20, yPos);
    doc.text(trans.description, 50, yPos);
    
    if (trans.debit > 0) {
      doc.text(`${settings.currency || 'PKR'} ${trans.debit.toFixed(2)}`, 120, yPos);
    }
    if (trans.credit > 0) {
      doc.text(`${settings.currency || 'PKR'} ${trans.credit.toFixed(2)}`, 150, yPos);
    }

    runningBalance = runningBalance + trans.debit - trans.credit;
    doc.text(`${settings.currency || 'PKR'} ${runningBalance.toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });
    yPos += 8;
  });

  return doc;
};
