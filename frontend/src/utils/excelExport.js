import * as XLSX from 'xlsx';

export const exportToExcel = (data, filename, sheetName = 'Sheet1') => {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${filename}.xlsx`);
};

export const exportSalesReport = (invoices) => {
  const data = invoices.map(inv => ({
    'Invoice Number': inv.invoice_number,
    'Date': inv.created_at?.toDate 
      ? inv.created_at.toDate().toLocaleDateString()
      : new Date(inv.created_at).toLocaleDateString(),
    'Customer': inv.customer_name || 'N/A',
    'Subtotal': inv.subtotal,
    'Discount': inv.discount,
    'Tax': inv.tax,
    'Total Amount': inv.total_amount,
    'Paid Amount': inv.paid_amount,
    'Balance': inv.total_amount - inv.paid_amount,
    'Status': inv.status,
  }));
  exportToExcel(data, 'sales-report', 'Sales Report');
};

export const exportOutstandingReport = (invoices) => {
  const data = invoices.map(inv => {
    const invDate = inv.created_at?.toDate 
      ? inv.created_at.toDate()
      : new Date(inv.created_at);
    const daysDiff = Math.floor((new Date() - invDate) / (1000 * 60 * 60 * 24));
    
    return {
      'Invoice Number': inv.invoice_number,
      'Date': invDate.toLocaleDateString(),
      'Customer': inv.customer_name || 'N/A',
      'Total Amount': inv.total_amount,
      'Paid Amount': inv.paid_amount,
      'Outstanding': inv.total_amount - inv.paid_amount,
      'Days Overdue': daysDiff,
      'Status': inv.status,
    };
  });
  exportToExcel(data, 'outstanding-report', 'Outstanding Report');
};
