import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { initializeData } from '../services/localStorage.js';

export default function CreateOrder() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(false);
  const [productSearch, setProductSearch] = useState({}); // Track search terms for each item

  useEffect(() => {
    initializeData();
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [customersRes, productsRes] = await Promise.all([
        api.get('/api/customers'),
        api.get('/api/products'),
      ]);
      setCustomers(customersRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const addItem = () => {
    const newIndex = items.length;
    setItems([
      ...items,
      {
        product_id: '',
        quantity: 1,
        price: 0,
      },
    ]);
    // Initialize product search for new item
    setProductSearch({ ...productSearch, [newIndex]: '' });
    // Focus on product search after a brief delay
    setTimeout(() => {
      const productSearchInput = document.querySelector(`input[data-item-index="${newIndex}"][data-field="product_search"]`);
      if (productSearchInput) {
        productSearchInput.focus();
      }
    }, 100);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;

    // Auto-fill price when product is selected
    if (field === 'product_id') {
      const product = products.find((p) => p.id === value);
      if (product) {
        newItems[index].price = product.sale_price || 0;
      }
    }

    setItems(newItems);
  };

  const handleProductSearch = (index, searchTerm) => {
    setProductSearch({ ...productSearch, [index]: searchTerm });
    // Auto-select if exact match found
    const exactMatch = products.find((p) =>
      p.name.toLowerCase() === searchTerm.toLowerCase()
    );
    if (exactMatch) {
      updateItem(index, 'product_id', exactMatch.id);
    } else if (items[index]?.product_id) {
      // Clear selection if no match
      updateItem(index, 'product_id', '');
    }
  };

  const handleProductSelect = (index, productId) => {
    if (productId) {
      updateItem(index, 'product_id', productId);
      const product = products.find((p) => p.id === productId);
      if (product) {
        setProductSearch({ ...productSearch, [index]: product.name });
      }
      // Auto-focus quantity field
      setTimeout(() => {
        const quantityInput = document.querySelector(`input[data-item-index="${index}"][data-field="quantity"]`);
        if (quantityInput) {
          quantityInput.focus();
          quantityInput.select();
        }
      }, 100);
    }
  };

  const handleKeyDown = (e, index, field) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // If searching for product, select first match
      if (field === 'product_search') {
        const searchTerm = (productSearch[index] || '').trim();
        if (searchTerm) {
          // Try exact match first
          let matchedProduct = products.find((p) =>
            p.name.toLowerCase() === searchTerm.toLowerCase()
          );
          // If no exact match, get first partial match
          if (!matchedProduct) {
            matchedProduct = products.find((p) =>
              p.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
          }
          if (matchedProduct) {
            handleProductSelect(index, matchedProduct.id);
          } else {
            toast.error('Product not found');
          }
        }
      }
      // If quantity is entered, move to price
      else if (field === 'quantity' && items[index].quantity) {
        const priceInput = document.querySelector(`input[data-item-index="${index}"][data-field="price"]`);
        if (priceInput) {
          priceInput.focus();
          priceInput.select();
        }
      }
      // If price is entered and all fields are filled, add new item
      else if (field === 'price' && items[index].product_id && items[index].quantity && items[index].price) {
        addItem();
        // Focus on the new product search after a brief delay
        setTimeout(() => {
          const newIndex = items.length;
          const productSearchInput = document.querySelector(`input[data-item-index="${newIndex}"][data-field="product_search"]`);
          if (productSearchInput) {
            productSearchInput.focus();
          }
        }, 100);
      }
    }
  };

  const getFilteredProducts = (index) => {
    const searchTerm = productSearch[index] || '';
    if (!searchTerm) return products.slice(0, 10); // Show first 10 when no search
    return products.filter((p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 10);
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => {
      return sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0);
    }, 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discountAmount = (subtotal * parseFloat(discount)) / 100;
    const afterDiscount = subtotal - discountAmount;
    const taxAmount = (afterDiscount * parseFloat(tax)) / 100;
    return afterDiscount + taxAmount;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedCustomer) {
      toast.error('Please select a customer');
      return;
    }

    if (items.length === 0) {
      toast.error('Please add at least one item');
      return;
    }

    // Validate items
    for (const item of items) {
      if (!item.product_id) {
        toast.error('Please select a product for all items');
        return;
      }
      if (item.quantity <= 0) {
        toast.error('Quantity must be greater than 0');
        return;
      }
    }

    setLoading(true);

    try {
      await api.post('/api/orders', {
        customer_id: selectedCustomer,
        items: items.map((item) => ({
          product_id: item.product_id,
          quantity: parseFloat(item.quantity),
          price: parseFloat(item.price),
        })),
        discount: parseFloat(discount) || 0,
        tax: parseFloat(tax) || 0,
        status: status,
      });

      toast.success('Order created successfully');
      navigate('/orders');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link
          to="/orders"
          className="text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-3xl font-bold text-gray-800">Create Order</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Customer Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Customer *
              </label>
              <select
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select a customer</option>
                {customers
                  .filter((c) => c.status === 'active')
                  .map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Order Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Items</h2>
            <button
              type="button"
              onClick={addItem}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Item
            </button>
          </div>

          <div className="space-y-4">
            {items.map((item, index) => {
              const product = products.find((p) => p.id === item.product_id);
              return (
                <div
                  key={index}
                  className="grid grid-cols-12 gap-4 p-4 border border-gray-200 rounded-lg"
                >
                  <div className="col-span-5">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product * (Type to search, Press Enter to select)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={productSearch[index] !== undefined 
                          ? productSearch[index] 
                          : (products.find(p => p.id === item.product_id)?.name || '')}
                        onChange={(e) => {
                          const value = e.target.value;
                          handleProductSearch(index, value);
                        }}
                        onKeyDown={(e) => handleKeyDown(e, index, 'product_search')}
                        onFocus={(e) => {
                          if (item.product_id) {
                            e.target.select();
                          }
                        }}
                        onBlur={() => {
                          // Keep the product name if selected
                          if (item.product_id) {
                            const product = products.find(p => p.id === item.product_id);
                            if (product) {
                              setProductSearch({ ...productSearch, [index]: product.name });
                            }
                          }
                        }}
                        data-item-index={index}
                        data-field="product_search"
                        placeholder="Type product name and press Enter..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        list={`product-list-${index}`}
                        autoComplete="off"
                      />
                      <datalist id={`product-list-${index}`}>
                        {getFilteredProducts(index).map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name} - Stock: {p.stock_qty} {p.unit} - PKR {p.sale_price}
                          </option>
                        ))}
                      </datalist>
                      {item.product_id && (
                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                          <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">✓</span>
                        </div>
                      )}
                    </div>
                    {/* Hidden select for form validation */}
                    <select
                      value={item.product_id}
                      onChange={(e) => handleProductSelect(index, e.target.value)}
                      required
                      className="hidden"
                      tabIndex={-1}
                    >
                      <option value="">Select product</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quantity *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(index, 'quantity', e.target.value)
                      }
                      onKeyDown={(e) => handleKeyDown(e, index, 'quantity')}
                      data-item-index={index}
                      data-field="quantity"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.price}
                      onChange={(e) => updateItem(index, 'price', e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 'price')}
                      data-item-index={index}
                      data-field="price"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="col-span-1 flex items-end">
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  {product && (
                    <div className="col-span-12 text-sm text-gray-600">
                      Total: PKR{' '}
                      {(
                        (parseFloat(item.quantity) || 0) *
                        (parseFloat(item.price) || 0)
                      ).toFixed(2)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {items.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              Click "Add Item" to add products to the order
            </p>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Summary</h2>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-700">Subtotal:</span>
              <span className="font-medium">PKR {calculateSubtotal().toFixed(2)}</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Discount (%)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tax (%)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="border-t pt-4 flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span>PKR {calculateTotal().toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <Link
            to="/orders"
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading || items.length === 0}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
