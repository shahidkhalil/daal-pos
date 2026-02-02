import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, Filter, Grid, List } from 'lucide-react';
import api from '../services/api.js';
import { useCart } from '../hooks/useCart.jsx';
import toast from 'react-hot-toast';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const { addToCart } = useCart();

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = products.filter((p) =>
        p.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [searchTerm, products]);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products');
      const productsData = response.data || [];
      setProducts(productsData);
      setFilteredProducts(productsData);
    } catch (error) {
      console.error('Error fetching products:', error);
      // Fallback to dummy data if API fails
      const dummyProducts = [
        { id: '1', name: 'Moong Daal', sale_price: 180, unit: 'KG', stock_qty: 500 },
        { id: '2', name: 'Masoor Daal', sale_price: 170, unit: 'KG', stock_qty: 450 },
        { id: '3', name: 'Chana Daal', sale_price: 200, unit: 'KG', stock_qty: 400 },
        { id: '4', name: 'Toor Daal', sale_price: 190, unit: 'KG', stock_qty: 350 },
        { id: '5', name: 'Urad Daal', sale_price: 220, unit: 'KG', stock_qty: 300 },
        { id: '6', name: 'Arhar Daal', sale_price: 195, unit: 'KG', stock_qty: 380 },
        { id: '7', name: 'Moong Daal (Split)', sale_price: 185, unit: 'KG', stock_qty: 320 },
        { id: '8', name: 'Chana Daal (Split)', sale_price: 205, unit: 'KG', stock_qty: 280 },
        { id: '9', name: 'Masoor Daal (Whole)', sale_price: 175, unit: 'KG', stock_qty: 250 },
        { id: '10', name: 'Mixed Daal', sale_price: 195, unit: 'KG', stock_qty: 200 },
      ];
      setProducts(dummyProducts);
      setFilteredProducts(dummyProducts);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
    toast.success(`${product.name} added to cart!`);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Our Premium Products</h1>
          <p className="text-xl text-primary-100">Discover our complete collection of authentic daal products</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search and Filter Bar */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 w-full relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search products by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          {searchTerm && (
            <div className="mt-4 text-sm text-gray-600">
              Found {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Products Display */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
            <p className="text-gray-500 text-lg mb-4">No products found</p>
            <p className="text-gray-400">Try adjusting your search terms</p>
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 overflow-hidden border border-gray-100"
                  >
                    <div className="relative aspect-square bg-gradient-to-br from-amber-100 via-orange-100 to-yellow-100 overflow-hidden">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-7xl opacity-30 group-hover:scale-110 transition-transform">🌾</span>
                      </div>
                      {index < 3 && (
                        <div className="absolute top-4 right-4 bg-primary-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                          Popular
                        </div>
                      )}
                      {product.stock_qty && product.stock_qty < 50 && (
                        <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                          Low Stock
                        </div>
                      )}
                    </div>
                    
                    <div className="p-6">
                      <Link to={`/products/${product.id}`}>
                        <h3 className="font-bold text-xl mb-2 text-gray-900 group-hover:text-primary-600 transition-colors">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-gray-500 mb-3 text-sm">Per {product.unit}</p>
                      
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-2xl font-bold text-primary-600">
                            PKR {product.sale_price?.toFixed(2) || '0.00'}
                          </p>
                          {product.stock_qty && (
                            <p className="text-xs text-gray-500 mt-1">
                              Stock: {product.stock_qty} {product.unit}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Link
                          to={`/products/${product.id}`}
                          className="flex-1 text-center bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                        >
                          View Details
                        </Link>
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-all transform hover:scale-105 flex items-center justify-center space-x-2"
                        >
                          <ShoppingCart className="w-5 h-5" />
                          <span className="hidden sm:inline">Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all p-6 flex flex-col md:flex-row items-center gap-6"
                  >
                    <div className="w-full md:w-32 h-32 bg-gradient-to-br from-amber-100 via-orange-100 to-yellow-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-5xl opacity-30">🌾</span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <Link to={`/products/${product.id}`}>
                        <h3 className="font-bold text-2xl mb-2 text-gray-900 hover:text-primary-600 transition-colors">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-gray-500 mb-2">Per {product.unit}</p>
                      {product.stock_qty && (
                        <p className="text-sm text-gray-600">
                          Stock: {product.stock_qty} {product.unit}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex flex-col md:flex-row items-center gap-4">
                      <div className="text-right">
                        <p className="text-3xl font-bold text-primary-600">
                          PKR {product.sale_price?.toFixed(2) || '0.00'}
                        </p>
                      </div>
                      
                      <div className="flex gap-2">
                        <Link
                          to={`/products/${product.id}`}
                          className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                        >
                          View
                        </Link>
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-all transform hover:scale-105 flex items-center space-x-2"
                        >
                          <ShoppingCart className="w-5 h-5" />
                          <span>Add to Cart</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Results Count */}
        {filteredProducts.length > 0 && (
          <div className="mt-8 text-center text-gray-600">
            Showing {filteredProducts.length} of {products.length} products
          </div>
        )}
      </div>
    </div>
  );
}
