import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { generateInvoicePDF } from '../utils/pdfGenerator.js';
import { getProductUrduName, getCustomerUrduName } from '../utils/urduNames.js';
import { initializeData } from '../services/localStorage.js';

export default function ViewInvoice() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeData();
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const [invoiceRes, customersRes, settingsRes] = await Promise.all([
        api.get(`/api/invoices/${id}`),
        api.get('/api/customers'),
        api.get('/api/settings'),
      ]);

      setInvoice(invoiceRes.data);
      setSettings(settingsRes.data);
      
      if (invoiceRes.data) {
        const customerData = customersRes.data.find(
          (c) => c.id === invoiceRes.data.customer_id
        );
        setCustomer(customerData);
      }
    } catch (error) {
      toast.error('Failed to load invoice');
      console.error('Error fetching invoice:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!invoice || !customer || !settings) {
      toast.error('Invoice data not available');
      return;
    }

    try {
      const invoiceWithDate = {
        ...invoice,
        created_at: invoice.created_at
          ? { toDate: () => new Date(invoice.created_at) }
          : null,
      };

      const pdf = generateInvoicePDF(invoiceWithDate, customer, settings);
      pdf.save(`invoice-${invoice.invoice_number}.pdf`);
      toast.success('Invoice PDF generated');
    } catch (error) {
      toast.error('Failed to generate PDF');
      console.error('PDF generation error:', error);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Invoice not found</p>
        <Link
          to="/invoices"
          className="text-blue-600 hover:text-blue-800"
        >
          Back to Invoices
        </Link>
      </div>
    );
  }

  const balance = invoice.total_amount - invoice.paid_amount;
  const discountAmount = (invoice.subtotal * invoice.discount) / 100;
  const afterDiscount = invoice.subtotal - discountAmount;
  const taxAmount = (afterDiscount * invoice.tax) / 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/invoices"
            className="text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Invoice {invoice.invoice_number}
            </h1>
            <p className="text-gray-600">
              {format(new Date(invoice.created_at), 'MMMM d, yyyy')}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={handleDownloadPDF}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Download className="w-5 h-5 mr-2" />
            Download PDF
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            <Printer className="w-5 h-5 mr-2" />
            Print
          </button>
        </div>
      </div>

      {/* Invoice Details */}
      <div className="bg-white rounded-lg shadow p-8" id="invoice-print">
        {/* Company Header */}
        <div className="mb-8 border-b pb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {settings?.company_name || 'Daal Distribution Company'}
          </h2>
          {settings?.company_address && (
            <p className="text-gray-600">{settings.company_address}</p>
          )}
          {settings?.company_phone && (
            <p className="text-gray-600">Phone: {settings.company_phone}</p>
          )}
          {settings?.company_email && (
            <p className="text-gray-600">Email: {settings.company_email}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          {/* Bill To */}
          <div>
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">
              Bill To
            </h3>
            <p className="text-lg font-medium text-gray-900" dir="rtl" style={{ fontFamily: 'Arial, sans-serif' }}>
              {getCustomerUrduName(customer?.name || 'Unknown', customer)}
            </p>
            {customer?.name_urdu && customer.name_urdu !== customer.name && (
              <p className="text-sm text-gray-500 mt-1">({customer.name})</p>
            )}
            {customer?.address && (
              <p className="text-gray-600 mt-1">{customer.address}</p>
            )}
            {customer?.phone && (
              <p className="text-gray-600 mt-1">Phone: {customer.phone}</p>
            )}
          </div>

          {/* Invoice Info */}
          <div className="text-right">
            <div className="mb-4">
              <p className="text-sm text-gray-500">Invoice Number</p>
              <p className="text-lg font-semibold">{invoice.invoice_number}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Date</p>
              <p className="text-lg font-semibold">
                {format(new Date(invoice.created_at), 'MMM d, yyyy')}
              </p>
            </div>
            <div className="mt-4">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  invoice.status === 'paid'
                    ? 'bg-green-100 text-green-800'
                    : invoice.status === 'partially_paid'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                {invoice.status?.replace('_', ' ').toUpperCase() || 'UNPAID'}
              </span>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-8">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  Item
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                  Quantity
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                  Price
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {invoice.items?.map((item, index) => {
                // Use Urdu name if available, otherwise use English name
                const productUrduName = item.product_name || item.product_name_english || 'Product';
                const productEnglishName = item.product_name_english || item.product_name;
                return (
                <tr key={index}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900" dir="rtl" style={{ fontFamily: 'Arial, sans-serif', fontSize: '16px' }}>
                      {productUrduName}
                    </div>
                    {productEnglishName && productUrduName !== productEnglishName && (
                      <div className="text-xs text-gray-500 mt-1">
                        ({productEnglishName})
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {item.quantity} {item.product_unit || ''}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-900">
                    {settings?.currency || 'PKR'} {item.price?.toFixed(2) || '0.00'}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {settings?.currency || 'PKR'} {item.total?.toFixed(2) || '0.00'}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-64 space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal:</span>
              <span className="font-medium">
                {settings?.currency || 'PKR'} {invoice.subtotal?.toFixed(2) || '0.00'}
              </span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>Discount ({invoice.discount}%):</span>
                <span className="font-medium">
                  {settings?.currency || 'PKR'} {discountAmount.toFixed(2)}
                </span>
              </div>
            )}
            {invoice.tax > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>Tax ({invoice.tax}%):</span>
                <span className="font-medium">
                  {settings?.currency || 'PKR'} {taxAmount.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
              <span>Total:</span>
              <span>
                {settings?.currency || 'PKR'} {invoice.total_amount?.toFixed(2) || '0.00'}
              </span>
            </div>
            <div className="flex justify-between text-gray-600 pt-2">
              <span>Paid:</span>
              <span className="font-medium">
                {settings?.currency || 'PKR'} {invoice.paid_amount?.toFixed(2) || '0.00'}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold text-red-600 pt-2 border-t">
              <span>Balance:</span>
              <span>
                {settings?.currency || 'PKR'} {balance.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        {settings?.invoice_footer && (
          <div className="mt-8 pt-6 border-t text-center text-gray-600">
            <p>{settings.invoice_footer}</p>
          </div>
        )}
      </div>
    </div>
  );
}
