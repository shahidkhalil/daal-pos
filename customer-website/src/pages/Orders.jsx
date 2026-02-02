import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import api from '../services/api.js';
import toast from 'react-hot-toast';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data || []);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-gray-600 text-lg mb-4">No orders yet</p>
          <a href="/products" className="btn-primary inline-block">
            Start Shopping
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="card">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold">Order #{order.order_number}</h3>
                  <p className="text-gray-600">
                    {format(new Date(order.created_at), 'MMM d, yyyy')}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    order.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : order.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {order.status?.toUpperCase()}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {order.items?.map((item, index) => (
                  <div key={index} className="flex justify-between text-gray-700">
                    <span>
                      {item.product_name} x {item.quantity}
                    </span>
                    <span>PKR {item.total?.toFixed(2) || '0.00'}</span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary-600">
                  PKR {order.total_amount?.toFixed(2) || '0.00'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
