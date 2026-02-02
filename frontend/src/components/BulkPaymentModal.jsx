import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { X, Plus, Trash2 } from 'lucide-react';

export default function BulkPaymentModal({ isOpen, onClose }) {
  const [customers, setCustomers] = useState([]);
  const [invoices, setInvoices] = useState({});
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchCustomers();
    }
  }, [isOpen]);

  const fetchCustomers = async () => {
    setFetching(true);
    try {
      const response = await api.get('/api/customers');
      setCustomers(response.data || []);
    } catch (error) {
      toast.error('Failed to load customers');
    } finally {
      setFetching(false);
    }
  };

  const fetchCustomerInvoices = async (customerId) => {
    try {
      const response = await api.get(`/api/invoices/customer/${customerId}`);
      const outstanding = (response.data || []).filter(
        (inv) => (inv.total_amount || 0) > (inv.paid_amount || 0)
      );
      setInvoices((prev) => ({ ...prev, [customerId]: outstanding }));
    } catch (error) {
      console.error('Error fetching invoices:', error);
    }
  };

  const addPayment = () => {
    setPayments([
      ...payments,
      {
        customer_id: '',
        invoice_id: '',
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        method: 'cash',
      },
    ]);
  };

  const removePayment = (index) => {
    setPayments(payments.filter((_, i) => i !== index));
  };

  const updatePayment = (index, field, value) => {
    const newPayments = [...payments];
    newPayments[index][field] = value;

    // Auto-fill invoice and amount when customer is selected
    if (field === 'customer_id' && value) {
      fetchCustomerInvoices(value);
      newPayments[index].invoice_id = '';
      newPayments[index].amount = '';
    }

    // Auto-fill amount when invoice is selected
    if (field === 'invoice_id' && value) {
      const customerId = newPayments[index].customer_id;
      const customerInvoices = invoices[customerId] || [];
      const selectedInvoice = customerInvoices.find((inv) => inv.id === value);
      if (selectedInvoice) {
        const outstanding = selectedInvoice.total_amount - selectedInvoice.paid_amount;
        newPayments[index].amount = outstanding.toFixed(2);
      }
    }

    setPayments(newPayments);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const paymentPromises = payments.map((payment) =>
        api.post('/api/invoices/payment', {
          invoice_id: payment.invoice_id,
          customer_id: payment.customer_id,
          amount: parseFloat(payment.amount),
          payment_date: payment.payment_date,
          method: payment.method,
        })
      );

      await Promise.all(paymentPromises);
      toast.success(`Successfully recorded ${payments.length} payment(s)`);
      setPayments([]);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to record payments');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const totalAmount = payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">Bulk Payment Entry</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Payment Entries */}
            <div className="space-y-4">
              {payments.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                  <p className="text-gray-500 mb-4">No payments added yet</p>
                  <button
                    type="button"
                    onClick={addPayment}
                    className="btn-primary flex items-center space-x-2 mx-auto"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Add Payment</span>
                  </button>
                </div>
              ) : (
                payments.map((payment, index) => (
                  <div key={index} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-semibold text-lg">Payment #{index + 1}</h3>
                      <button
                        type="button"
                        onClick={() => removePayment(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Customer *
                        </label>
                        <select
                          value={payment.customer_id}
                          onChange={(e) => updatePayment(index, 'customer_id', e.target.value)}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select customer</option>
                          {customers.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} - Balance: PKR {c.balance?.toFixed(2) || '0.00'}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Invoice *
                        </label>
                        <select
                          value={payment.invoice_id}
                          onChange={(e) => updatePayment(index, 'invoice_id', e.target.value)}
                          required
                          disabled={!payment.customer_id}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        >
                          <option value="">Select invoice</option>
                          {(invoices[payment.customer_id] || []).map((inv) => {
                            const outstanding = inv.total_amount - inv.paid_amount;
                            return (
                              <option key={inv.id} value={inv.id}>
                                {inv.invoice_number} - Outstanding: PKR {outstanding.toFixed(2)}
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Amount (PKR) *
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          required
                          value={payment.amount}
                          onChange={(e) => updatePayment(index, 'amount', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="0.00"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Payment Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={payment.payment_date}
                          onChange={(e) => updatePayment(index, 'payment_date', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Payment Method *
                        </label>
                        <select
                          value={payment.method}
                          onChange={(e) => updatePayment(index, 'method', e.target.value)}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="cash">Cash</option>
                          <option value="bank">Bank Transfer</option>
                          <option value="cheque">Cheque</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add Payment Button */}
            <button
              type="button"
              onClick={addPayment}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-700 hover:border-blue-500 hover:text-blue-600 transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Add Another Payment</span>
            </button>

            {/* Summary */}
            {payments.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Total Payments:</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {payments.length} payment(s)
                  </span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="font-semibold text-gray-700">Total Amount:</span>
                  <span className="text-2xl font-bold text-blue-600">
                    PKR {totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || payments.length === 0}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Processing...' : `Record ${payments.length} Payment(s)`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
