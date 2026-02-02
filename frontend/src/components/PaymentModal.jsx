import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

export default function PaymentModal({ isOpen, onClose, invoices, customers }) {
  const [formData, setFormData] = useState({
    invoice_id: '',
    customer_id: '',
    amount: '',
    payment_date: new Date().toISOString().split('T')[0],
    method: 'cash',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        invoice_id: '',
        customer_id: '',
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        method: 'cash',
      });
    }
  }, [isOpen]);

  const handleInvoiceChange = (invoiceId) => {
    const invoice = invoices.find((inv) => inv.id === invoiceId);
    if (invoice) {
      const outstanding = invoice.total_amount - invoice.paid_amount;
      setFormData({
        ...formData,
        invoice_id: invoiceId,
        customer_id: invoice.customer_id,
        amount: outstanding.toFixed(2),
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/api/invoices/payment', {
        ...formData,
        amount: parseFloat(formData.amount),
      });
      toast.success('Payment recorded successfully');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const selectedInvoice = invoices.find((inv) => inv.id === formData.invoice_id);
  const maxAmount = selectedInvoice
    ? selectedInvoice.total_amount - selectedInvoice.paid_amount
    : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Record Payment</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Invoice *
            </label>
            <select
              value={formData.invoice_id}
              onChange={(e) => handleInvoiceChange(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select invoice</option>
              {invoices.map((inv) => {
                const customer = customers[inv.customer_id];
                const outstanding = inv.total_amount - inv.paid_amount;
                return (
                  <option key={inv.id} value={inv.id}>
                    {inv.invoice_number} - {customer?.name || 'Unknown'} - Outstanding: PKR{' '}
                    {outstanding.toFixed(2)}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedInvoice && (
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">
                Total: PKR {selectedInvoice.total_amount.toFixed(2)}
              </p>
              <p className="text-sm text-gray-600">
                Paid: PKR {selectedInvoice.paid_amount.toFixed(2)}
              </p>
              <p className="text-sm font-medium text-gray-800">
                Outstanding: PKR {maxAmount.toFixed(2)}
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount (PKR) *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">PKR</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={maxAmount}
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
                className="w-full pl-12 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Maximum: PKR {maxAmount.toFixed(2)}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Date *
            </label>
            <input
              type="date"
              value={formData.payment_date}
              onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Method *
            </label>
            <select
              value={formData.method}
              onChange={(e) => setFormData({ ...formData, method: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="cash">Cash</option>
              <option value="bank">Bank Transfer</option>
              <option value="cheque">Cheque</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Recording...' : 'Record Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
