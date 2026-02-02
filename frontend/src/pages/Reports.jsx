import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { exportSalesReport, exportOutstandingReport } from '../utils/excelExport.js';
import { generateLedgerPDF } from '../utils/pdfGenerator.js';
import { initializeData } from '../services/localStorage.js';

export default function Reports() {
  const [searchParams, setSearchParams] = useSearchParams();
  const customerId = searchParams.get('customer');
  
  const [salesReport, setSalesReport] = useState([]);
  const [outstandingReport, setOutstandingReport] = useState([]);
  const [agingReport, setAgingReport] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customersMap, setCustomersMap] = useState({});
  const [settings, setSettings] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(customerId || '');
  // Set date range to last year to include all dummy data
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 365), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    initializeData();
    fetchCustomers();
    fetchSettings();
    // Small delay to ensure data is initialized
    setTimeout(() => {
      fetchReports();
    }, 100);
  }, []);

  useEffect(() => {
    if (selectedCustomer) {
      fetchCustomerLedger();
    }
  }, [selectedCustomer]);

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/api/customers');
      setCustomers(response.data);
      const map = {};
      response.data.forEach((c) => {
        map[c.id] = c;
      });
      setCustomersMap(map);
    } catch (error) {
      toast.error('Failed to load customers');
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await api.get('/api/settings');
      setSettings(response.data);
    } catch (error) {
      console.error('Failed to load settings');
    }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [salesRes, outstandingRes, agingRes] = await Promise.all([
        api.get('/api/invoices/sales-report', {
          params: { startDate, endDate },
        }),
        api.get('/api/invoices/outstanding'),
        api.get('/api/invoices/aging'),
      ]);

      console.log('Sales Report Data:', salesRes.data);
      console.log('Outstanding Report Data:', outstandingRes.data);
      console.log('Aging Report Data:', agingRes.data);

      setSalesReport(salesRes.data || []);
      setOutstandingReport(outstandingRes.data || []);
      setAgingReport(agingRes.data || []);
      
      if (salesRes.data && salesRes.data.length === 0) {
        toast.info('No invoices found for the selected date range. Try clicking "Show All" to see all invoices.');
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports: ' + (error.message || 'Unknown error'));
      setSalesReport([]);
      setOutstandingReport([]);
      setAgingReport([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerLedger = async () => {
    if (!selectedCustomer) return;

    try {
      const [invoicesRes, paymentsRes] = await Promise.all([
        api.get(`/api/invoices/customer/${selectedCustomer}`),
        api.get(`/api/payments/customer/${selectedCustomer}`),
      ]);

      // Ledger data is now available
      return { invoices: invoicesRes.data, payments: paymentsRes.data };
    } catch (error) {
      console.error('Failed to load ledger');
      return { invoices: [], payments: [] };
    }
  };

  const handleExportSales = () => {
    if (salesReport.length === 0) {
      toast.error('No data to export');
      return;
    }
    const reportWithCustomers = salesReport.map(inv => ({
      ...inv,
      customer_name: customersMap[inv.customer_id]?.name || 'Unknown'
    }));
    exportSalesReport(reportWithCustomers);
    toast.success('Sales report exported');
  };

  const handleExportOutstanding = () => {
    if (outstandingReport.length === 0) {
      toast.error('No data to export');
      return;
    }
    const reportWithCustomers = outstandingReport.map(inv => ({
      ...inv,
      customer_name: customersMap[inv.customer_id]?.name || 'Unknown'
    }));
    exportOutstandingReport(reportWithCustomers);
    toast.success('Outstanding report exported');
  };

  const handleExportLedger = async () => {
    if (!selectedCustomer || !settings) {
      toast.error('Please select a customer');
      return;
    }

    try {
      const customer = customers.find((c) => c.id === selectedCustomer);
      const [invoicesRes, paymentsRes] = await Promise.all([
        api.get(`/api/invoices/customer/${selectedCustomer}`),
        api.get(`/api/payments/customer/${selectedCustomer}`),
      ]);
      
      const pdf = generateLedgerPDF(customer, invoicesRes.data, paymentsRes.data, settings);
      pdf.save(`ledger-${customer.name}-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
      toast.success('Ledger PDF generated');
    } catch (error) {
      toast.error('Failed to generate ledger PDF');
    }
  };

  const agingSummary = {
    '0-30': agingReport.filter((r) => r.age_category === '0-30').reduce((sum, r) => sum + (r.outstanding_amount || 0), 0),
    '31-60': agingReport.filter((r) => r.age_category === '31-60').reduce((sum, r) => sum + (r.outstanding_amount || 0), 0),
    '60+': agingReport.filter((r) => r.age_category === '60+').reduce((sum, r) => sum + (r.outstanding_amount || 0), 0),
  };

  const totalSales = salesReport.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
  const totalOutstanding = outstandingReport.reduce((sum, inv) => sum + ((inv.total_amount || 0) - (inv.paid_amount || 0)), 0);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Reports</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Total Invoices</p>
          <p className="text-2xl font-bold text-gray-800">{salesReport.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Total Sales</p>
          <p className="text-2xl font-bold text-green-600">PKR {totalSales.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Outstanding Invoices</p>
          <p className="text-2xl font-bold text-orange-600">{outstandingReport.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-600">Total Outstanding</p>
          <p className="text-2xl font-bold text-red-600">PKR {totalOutstanding.toFixed(2)}</p>
        </div>
      </div>

      {/* Sales Report */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Sales Report</h2>
            {salesReport.length > 0 && (
              <p className="text-sm text-gray-600 mt-1">
                Showing {salesReport.length} invoice(s) | Total: PKR {salesReport.reduce((sum, inv) => sum + (inv.total_amount || 0), 0).toFixed(2)}
              </p>
            )}
          </div>
          <div className="flex space-x-2 flex-wrap">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            />
            <button
              onClick={fetchReports}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Filter
            </button>
            <button
              onClick={() => {
                setStartDate(format(subDays(new Date(), 365), 'yyyy-MM-dd'));
                setEndDate(format(new Date(), 'yyyy-MM-dd'));
                setTimeout(() => fetchReports(), 100);
              }}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Show All
            </button>
            <button
              onClick={handleExportSales}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Excel
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Invoice #</th>
                <th className="px-4 py-2 text-left">Date</th>
                <th className="px-4 py-2 text-left">Customer</th>
                <th className="px-4 py-2 text-left">Total</th>
                <th className="px-4 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-4 py-2 text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  </td>
                </tr>
              ) : salesReport.length > 0 ? (
                <>
                  {salesReport.map((invoice) => {
                    const customer = customersMap[invoice.customer_id];
                    return (
                      <tr key={invoice.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-2 font-medium">{invoice.invoice_number}</td>
                        <td className="px-4 py-2">
                          {format(new Date(invoice.created_at), 'MMM d, yyyy')}
                        </td>
                        <td className="px-4 py-2">{customer?.name || 'Unknown'}</td>
                        <td className="px-4 py-2 font-medium">PKR {invoice.total_amount?.toFixed(2) || '0.00'}</td>
                        <td className="px-4 py-2">
                          <span className={`px-2 py-1 rounded text-xs ${
                            invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                            invoice.status === 'partially_paid' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {invoice.status?.replace('_', ' ').toUpperCase() || 'UNPAID'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-gray-50 font-bold">
                    <td colSpan="3" className="px-4 py-2 text-right">Total:</td>
                    <td className="px-4 py-2">
                      PKR {salesReport.reduce((sum, inv) => sum + (inv.total_amount || 0), 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-2"></td>
                  </tr>
                </>
              ) : (
                <tr>
                  <td colSpan="5" className="px-4 py-2 text-center text-gray-500 py-8">
                    <div>
                      <p className="mb-2">No sales data for selected period</p>
                      <button
                        onClick={() => {
                          setStartDate(format(subDays(new Date(), 365), 'yyyy-MM-dd'));
                          setEndDate(format(new Date(), 'yyyy-MM-dd'));
                          setTimeout(() => fetchReports(), 100);
                        }}
                        className="text-blue-600 hover:text-blue-800 underline"
                      >
                        Click here to show all invoices
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Outstanding Report */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Outstanding Dues Report</h2>
            {outstandingReport.length > 0 && (
              <p className="text-sm text-gray-600 mt-1">
                {outstandingReport.length} invoice(s) with outstanding balance
              </p>
            )}
          </div>
          <button
            onClick={handleExportOutstanding}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </button>
        </div>

        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        )}
        
        {!loading && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Invoice #</th>
                <th className="px-4 py-2 text-left">Customer</th>
                <th className="px-4 py-2 text-left">Outstanding</th>
                <th className="px-4 py-2 text-left">Days Overdue</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-4 py-2 text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  </td>
                </tr>
              ) : outstandingReport.length > 0 ? (
                <>
                  {outstandingReport.map((invoice) => {
                    const customer = customers.find((c) => c.id === invoice.customer_id);
                    const outstanding = (invoice.total_amount || 0) - (invoice.paid_amount || 0);
                    return (
                      <tr key={invoice.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-2 font-medium">{invoice.invoice_number}</td>
                        <td className="px-4 py-2">{customer?.name || 'Unknown'}</td>
                        <td className="px-4 py-2 font-medium text-red-600">
                          PKR {outstanding.toFixed(2)}
                        </td>
                        <td className="px-4 py-2">
                          <span className={`px-2 py-1 rounded text-xs ${
                            (invoice.days_old || 0) > 60 ? 'bg-red-100 text-red-800' :
                            (invoice.days_old || 0) > 30 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {invoice.days_old || 0} days
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-gray-50 font-bold">
                    <td colSpan="2" className="px-4 py-2 text-right">Total Outstanding:</td>
                    <td className="px-4 py-2 text-red-600">
                      PKR {outstandingReport.reduce((sum, inv) => sum + ((inv.total_amount || 0) - (inv.paid_amount || 0)), 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-2"></td>
                  </tr>
                </>
              ) : (
                <tr>
                  <td colSpan="4" className="px-4 py-2 text-center text-gray-500 py-8">
                    No outstanding invoices
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        )}
      </div>

      {/* Aging Report */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Aging Report</h2>
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">0-30 Days</p>
              <p className="text-2xl font-bold text-blue-600">
                PKR {agingSummary['0-30']?.toFixed(2) || '0.00'}
              </p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">31-60 Days</p>
              <p className="text-2xl font-bold text-yellow-600">
                PKR {agingSummary['31-60']?.toFixed(2) || '0.00'}
              </p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">60+ Days</p>
              <p className="text-2xl font-bold text-red-600">
                PKR {agingSummary['60+']?.toFixed(2) || '0.00'}
              </p>
            </div>
          </div>
        )}
        {agingReport.length > 0 && (
          <div className="mt-4">
            <p className="text-sm text-gray-600">
              Total Outstanding: PKR {agingReport.reduce((sum, r) => sum + (r.outstanding_amount || 0), 0).toFixed(2)}
            </p>
          </div>
        )}
      </div>

      {/* Customer Ledger */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Customer Ledger</h2>
          <div className="flex space-x-2">
            <select
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">Select customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} - Balance: PKR {c.balance?.toFixed(2) || '0.00'}
                </option>
              ))}
            </select>
            {selectedCustomer && (
              <button
                onClick={handleExportLedger}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <FileText className="w-4 h-4 mr-2" />
                Download PDF
              </button>
            )}
          </div>
        </div>
        {selectedCustomer && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              Select a customer above to view their ledger statement. The PDF will include all invoices and payments.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
