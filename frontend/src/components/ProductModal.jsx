import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

const DAAL_TYPES = [
  'Moong Daal',
  'Masoor Daal',
  'Chana Daal',
  'Toor Daal',
  'Urad Daal',
  'Arhar Daal',
  'Moong Daal (Split)',
  'Chana Daal (Split)',
  'Masoor Daal (Whole)',
  'Mixed Daal',
];

export default function ProductModal({ isOpen, onClose, product }) {
  const [formData, setFormData] = useState({
    name: '',
    name_urdu: '',
    unit: 'KG',
    purchase_price: '',
    sale_price: '',
    stock_qty: '',
    low_stock_threshold: '10',
  });
  const [nameInputMode, setNameInputMode] = useState('dropdown'); // 'dropdown' or 'custom'
  const [selectedDaalType, setSelectedDaalType] = useState('');
  const [customName, setCustomName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (product) {
      const daalType = DAAL_TYPES.find((type) => type === product.name);
      if (daalType) {
        setSelectedDaalType(daalType);
        setNameInputMode('dropdown');
        setCustomName('');
      } else {
        setSelectedDaalType('');
        setNameInputMode('custom');
        setCustomName(product.name || '');
      }
      setFormData({
        name: product.name || '',
        name_urdu: product.name_urdu || '',
        unit: product.unit || 'KG',
        purchase_price: product.purchase_price || '',
        sale_price: product.sale_price || '',
        stock_qty: product.stock_qty || '',
        low_stock_threshold: product.low_stock_threshold || '10',
      });
    } else {
      setSelectedDaalType('');
      setCustomName('');
      setNameInputMode('dropdown');
      setFormData({
        name: '',
        name_urdu: '',
        unit: 'KG',
        purchase_price: '',
        sale_price: '',
        stock_qty: '',
        low_stock_threshold: '10',
      });
    }
  }, [product, isOpen]);

  useEffect(() => {
    if (nameInputMode === 'dropdown' && selectedDaalType) {
      setFormData((prev) => ({ ...prev, name: selectedDaalType }));
    } else if (nameInputMode === 'custom') {
      setFormData((prev) => ({ ...prev, name: customName }));
    }
  }, [selectedDaalType, customName, nameInputMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Ensure name is set
    const finalName = nameInputMode === 'dropdown' ? selectedDaalType : customName;
    if (!finalName || finalName.trim() === '') {
      toast.error('Please select a daal type or enter a product name');
      return;
    }
    
    setLoading(true);

    try {
      const data = {
        ...formData,
        name: finalName,
        purchase_price: parseFloat(formData.purchase_price) || 0,
        sale_price: parseFloat(formData.sale_price) || 0,
        stock_qty: parseFloat(formData.stock_qty) || 0,
        low_stock_threshold: parseFloat(formData.low_stock_threshold) || 10,
      };

      if (product) {
        await api.put(`/api/products/${product.id}`, data);
        toast.success('Product updated successfully');
      } else {
        await api.post('/api/products', data);
        toast.success('Product created successfully');
      }
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            {product ? 'Edit Product' : 'Add Product'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Name *
            </label>
            
            {/* Toggle between dropdown and custom input */}
            <div className="flex space-x-2 mb-2">
              <button
                type="button"
                onClick={() => {
                  setNameInputMode('dropdown');
                  setCustomName('');
                }}
                className={`px-3 py-1 text-sm rounded ${
                  nameInputMode === 'dropdown'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Select from List
              </button>
              <button
                type="button"
                onClick={() => {
                  setNameInputMode('custom');
                  setSelectedDaalType('');
                }}
                className={`px-3 py-1 text-sm rounded ${
                  nameInputMode === 'custom'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Enter Custom Name
              </button>
            </div>

            {nameInputMode === 'dropdown' ? (
              <select
                value={selectedDaalType}
                onChange={(e) => setSelectedDaalType(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select daal type</option>
                {DAAL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter product name (e.g., Moong Daal, Custom Product)"
              />
            )}
          </div>


          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Purchase Price *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.purchase_price}
                onChange={(e) =>
                  setFormData({ ...formData, purchase_price: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sale Price *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.sale_price}
                onChange={(e) =>
                  setFormData({ ...formData, sale_price: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Unit *
            </label>
            <select
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="KG">KG</option>
              <option value="Bag">Bag</option>
              <option value="Sack">Sack</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stock Quantity ({formData.unit})
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.stock_qty}
                onChange={(e) =>
                  setFormData({ ...formData, stock_qty: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Low Stock Threshold ({formData.unit})
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.low_stock_threshold}
                onChange={(e) =>
                  setFormData({ ...formData, low_stock_threshold: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="10"
              />
            </div>
          </div>

          {/* KG Quantity - Always visible */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity in KG (Optional - for reference)
            </label>
            <input
              type="number"
              step="0.01"
              placeholder="Enter quantity in KG"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              onBlur={(e) => {
                // If KG quantity is entered and unit is not KG, optionally convert
                if (e.target.value && formData.unit !== 'KG') {
                  // You can add conversion logic here if needed
                }
              }}
            />
            <p className="text-xs text-gray-600 mt-1">
              {formData.unit === 'KG' 
                ? 'This matches your selected unit' 
                : 'Enter equivalent quantity in KG for better tracking'}
            </p>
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
              {loading ? 'Saving...' : product ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
