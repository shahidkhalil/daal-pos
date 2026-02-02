import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { UserCheck, Users, DollarSign, FileText, TrendingUp, Mail, Phone } from 'lucide-react';
import { initializeData } from '../services/localStorage.js';
import { userService } from '../services/localStorage.js';

export default function Salespeople() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [salespeople, setSalespeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});

  useEffect(() => {
    initializeData();
    
    // Redirect if not admin
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }
    
    fetchSalespeople();
  }, [user, navigate]);

  const fetchSalespeople = async () => {
    try {
      setLoading(true);
      
      // Get all users with role 'sales'
      const allUsers = userService.getAll();
      const salesUsers = allUsers.filter(u => u.role === 'sales');
      
      // Get all data to calculate stats
      const [customersRes, invoicesRes, ordersRes, paymentsRes] = await Promise.all([
        api.get('/api/customers'),
        api.get('/api/invoices'),
        api.get('/api/orders'),
        api.get('/api/payments'),
      ]);
      
      const customers = customersRes.data || [];
      const invoices = invoicesRes.data || [];
      const orders = ordersRes.data || [];
      const payments = paymentsRes.data || [];
      
      // Calculate stats for each salesperson
      const salespeopleWithStats = salesUsers.map(salesperson => {
        // Get customers assigned to this salesperson
        const assignedCustomers = customers.filter(c => c.assigned_to === salesperson.id);
        const customerIds = assignedCustomers.map(c => c.id);
        
        // Get invoices for assigned customers
        const assignedInvoices = invoices.filter(inv => customerIds.includes(inv.customer_id));
        
        // Get orders for assigned customers
        const assignedOrders = orders.filter(order => customerIds.includes(order.customer_id));
        
        // Get payments for assigned customers
        const assignedPayments = payments.filter(p => customerIds.includes(p.customer_id));
        
        // Calculate totals
        const totalSales = assignedInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0);
        const totalPaid = assignedPayments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
        const totalOutstanding = assignedInvoices.reduce((sum, inv) => {
          const outstanding = (inv.total_amount || 0) - (inv.paid_amount || 0);
          return sum + (outstanding > 0 ? outstanding : 0);
        }, 0);
        
        // Count active vs inactive customers
        const activeCustomers = assignedCustomers.filter(c => c.status === 'active').length;
        const inactiveCustomers = assignedCustomers.length - activeCustomers;
        
        // Total credit limit
        const totalCreditLimit = assignedCustomers.reduce((sum, c) => sum + (c.credit_limit || 0), 0);
        const totalBalance = assignedCustomers.reduce((sum, c) => sum + (c.balance || 0), 0);
        
        return {
          ...salesperson,
          stats: {
            totalCustomers: assignedCustomers.length,
            activeCustomers,
            inactiveCustomers,
            totalInvoices: assignedInvoices.length,
            totalOrders: assignedOrders.length,
            totalSales,
            totalPaid,
            totalOutstanding,
            totalCreditLimit,
            totalBalance,
            paidInvoices: assignedInvoices.filter(inv => (inv.paid_amount || 0) >= (inv.total_amount || 0)).length,
            unpaidInvoices: assignedInvoices.filter(inv => (inv.paid_amount || 0) < (inv.total_amount || 0)).length,
          },
          customers: assignedCustomers,
        };
      });
      
      setSalespeople(salespeopleWithStats);
      
      // Calculate overall stats
      const overallStats = {
        totalSalespeople: salesUsers.length,
        totalCustomers: customers.length,
        totalSales: invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0),
        totalOutstanding: invoices.reduce((sum, inv) => {
          const outstanding = (inv.total_amount || 0) - (inv.paid_amount || 0);
          return sum + (outstanding > 0 ? outstanding : 0);
        }, 0),
      };
      setStats(overallStats);
      
    } catch (error) {
      console.error('Error fetching salespeople:', error);
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-red-600">You don't have permission to view this page.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Salespeople Management</h1>
          <p className="text-gray-600 mt-1">View and manage all sales personnel</p>
        </div>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Salespeople</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalSalespeople || 0}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <UserCheck className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Customers</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalCustomers || 0}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <Users className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Sales</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                PKR {(stats.totalSales || 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              <DollarSign className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Outstanding</p>
              <p className="text-3xl font-bold text-red-600 mt-2">
                PKR {(stats.totalOutstanding || 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <TrendingUp className="w-8 h-8 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Salespeople List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-gray-800">All Salespeople</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Salesperson
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customers
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Invoices
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Sales
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Outstanding
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Credit Limit
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {salespeople.map((salesperson) => (
                <tr key={salesperson.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{salesperson.name}</div>
                      <div className="text-sm text-gray-500 flex items-center mt-1">
                        <Mail className="w-3 h-3 mr-1" />
                        {salesperson.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      <span className="font-medium">{salesperson.stats.totalCustomers}</span>
                      <span className="text-gray-500"> total</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {salesperson.stats.activeCustomers} active, {salesperson.stats.inactiveCustomers} inactive
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      <span className="font-medium">{salesperson.stats.totalInvoices}</span>
                      <span className="text-gray-500"> invoices</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {salesperson.stats.paidInvoices} paid, {salesperson.stats.unpaidInvoices} unpaid
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm font-medium text-gray-900">
                      PKR {salesperson.stats.totalSales.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      {salesperson.stats.totalOrders} orders
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm font-medium text-red-600">
                      PKR {salesperson.stats.totalOutstanding.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm text-gray-900">
                      PKR {salesperson.stats.totalCreditLimit.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className={`text-sm font-medium ${
                      salesperson.stats.totalBalance >= 0 ? 'text-red-600' : 'text-green-600'
                    }`}>
                      PKR {Math.abs(salesperson.stats.totalBalance).toLocaleString()}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {salespeople.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No salespeople found</p>
          </div>
        )}
      </div>

      {/* Detailed Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {salespeople.map((salesperson) => (
          <div key={salesperson.id} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800">{salesperson.name}</h3>
                <p className="text-sm text-gray-500">{salesperson.email}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <UserCheck className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Customers</span>
                <span className="text-sm font-medium text-gray-900">
                  {salesperson.stats.totalCustomers} ({salesperson.stats.activeCustomers} active)
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Invoices</span>
                <span className="text-sm font-medium text-gray-900">
                  {salesperson.stats.totalInvoices}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Sales</span>
                <span className="text-sm font-medium text-gray-900">
                  PKR {salesperson.stats.totalSales.toLocaleString()}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Outstanding</span>
                <span className="text-sm font-medium text-red-600">
                  PKR {salesperson.stats.totalOutstanding.toLocaleString()}
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Balance</span>
                <span className={`text-sm font-medium ${
                  salesperson.stats.totalBalance >= 0 ? 'text-red-600' : 'text-green-600'
                }`}>
                  PKR {Math.abs(salesperson.stats.totalBalance).toLocaleString()}
                </span>
              </div>
              
              <div className="pt-3 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Credit Limit</span>
                  <span className="text-sm font-medium text-gray-900">
                    PKR {salesperson.stats.totalCreditLimit.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
