import React, { useState, useRef, useEffect } from 'react';
import { IndianRupee, Plus, Search, X, Package, Tag, Trash2 } from 'lucide-react';
import { fetchAllProductsWithoutFilter } from '@/services/products';

const ProductPricing = ({ products, onUpdateProductPrice, grandTotal, onAddProduct, onRemoveProduct }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [allProducts, setAllProducts] = useState([]);
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Fetch all products for the dropdown
  const fetchProducts = async () => {
    try {
      const response = await fetchAllProductsWithoutFilter();
      setAllProducts(response.results);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Flatten all products and sub-products for the dropdown
  const flattenedProducts = React.useMemo(() => {
    const flattened = [];

    allProducts.forEach((product) => {
      if (product.subproduct && product.subproduct.length > 0) {
        product.subproduct.forEach((subProduct) => {
          flattened.push({
            id: `${product._id}-${subProduct._id}`,
            mainProductId: product._id,
            subProductId: subProduct._id,
            title: `${product.title} - ${subProduct.subtitle}`,
            mainTitle: product.title,
            subTitle: subProduct.subtitle,
            type: 'subproduct',
            category: product.category?.title || 'Uncategorized',
            price: subProduct.saleingPrice || subProduct.mrp || 0,
            mrp: subProduct.mrp || 0,
            image: subProduct.image?.[0]?.url || null,
            sku: subProduct.sku,
          });
        });
      } else {
        flattened.push({
          id: product._id,
          mainProductId: product._id,
          subProductId: null,
          title: product.title,
          mainTitle: product.title,
          subTitle: null,
          type: 'main',
          category: product.category?.title || 'Uncategorized',
          price: product.minPrice || 0,
          mrp: product.maxPrice || 0,
          image: product.subproduct?.[0]?.image?.[0]?.url || null,
          sku: product.sku,
        });
      }
    });

    return flattened;
  }, [allProducts]);

  // Filter products based on search term
  const filteredProducts = React.useMemo(() => {
    if (!searchTerm) return flattenedProducts;

    return flattenedProducts.filter(
      (product) =>
        product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.mainTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.subTitle &&
          product.subTitle.toLowerCase().includes(searchTerm.toLowerCase())),
    );
  }, [flattenedProducts, searchTerm]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isDropdownOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isDropdownOpen]);

  const handleProductSelect = (product) => {
    const isAlreadySelected = products.some(
      (p) => p.id === product.id || p.sku === product.sku,
    );

    if (!isAlreadySelected) {
      const newProduct = {
        // Use consistent ID format - use mainProductId for main products, compound ID for sub-products
        id: product.subProductId ? product.subProductId : product.mainProductId,
        product_id: product.subProductId ? product.subProductId : product.mainProductId,
        mainProductId: product.mainProductId,
        subProductId: product.subProductId,
        sku: product.sku,
        title: product.title,
        quantity: 1,
        ppu: product.price || 0,
        discount: 0,
        totalAmount: product.price || 0,
        isNewlyAdded: true,
        type: product.type // 'main' or 'subproduct'
      };

      if (onAddProduct) {
        onAddProduct(newProduct);
      }
    }

    setSearchTerm('');
    setIsDropdownOpen(false);
  };

  const handleDropdownToggle = () => {
    setIsDropdownOpen(!isDropdownOpen);
    if (!isDropdownOpen) {
      setSearchTerm('');
    }
  };

  const handleRemoveProduct = (index) => {
    if (onRemoveProduct) {
      onRemoveProduct(index);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Product Details</h3>
        
        {/* Add Product Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={handleDropdownToggle}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute z-50 right-0 mt-1 w-96 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-hidden">
              {/* Search Input */}
              <div className="p-3 border-b border-gray-200">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>
              </div>

              {/* Products List */}
              <div className="max-h-48 overflow-y-auto">
                {filteredProducts.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">
                    {searchTerm ? 'No products found' : 'No products available'}
                  </div>
                ) : (
                  filteredProducts.map((product) => {
                    const isSelected = products.some(
                      (p) => p.id === product.id || p.sku === product.sku,
                    );

                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => handleProductSelect(product)}
                        disabled={isSelected}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0
                          ${isSelected ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'text-gray-700'}
                        `}
                      >
                        {/* Product Image */}
                        <div className="flex-shrink-0 w-10 h-10 rounded-lg overflow-hidden bg-gray-100">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div
                              className={`w-full h-full flex items-center justify-center
                              ${product.type === 'subproduct' ? 'bg-purple-100' : 'bg-blue-100'}
                            `}
                            >
                              {product.type === 'subproduct' ? (
                                <Package className="w-4 h-4 text-purple-600" />
                              ) : (
                                <Tag className="w-4 h-4 text-blue-600" />
                              )}
                            </div>
                          )}
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm truncate">
                              {product.mainTitle}
                            </span>
                            {product.type === 'subproduct' && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                                Variant
                              </span>
                            )}
                          </div>
                          {product.subTitle && (
                            <div className="text-xs text-gray-600 mt-0.5">
                              {product.subTitle}
                            </div>
                          )}
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-500">{product.sku}</span>
                            {product.price > 0 && (
                              <>
                                <span className="text-xs text-gray-400">•</span>
                                <span className="text-xs font-medium text-green-600">
                                  ₹{product.price}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Selected Indicator */}
                        {isSelected && (
                          <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-green-600"></div>
                          </div>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {products.map((product, index) => (
          <div key={index} className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center">
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
                <div className="flex items-center gap-2">
                  <p className="text-sm text-gray-900 font-medium">{product.sku}</p>
                  {product.isNewlyAdded && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                      New
                    </span>
                  )}
                  {product.type === 'subproduct' && (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                      Variant
                    </span>
                  )}
                </div>
                {product.title && (
                  <p className="text-xs text-gray-600 mt-1">{product.title}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={product.quantity}
                  onChange={(e) => onUpdateProductPrice(index, 'quantity', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price Per Unit</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={product.ppu}
                  onChange={(e) => onUpdateProductPrice(index, 'ppu', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Discount</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={product.discount}
                  onChange={(e) => onUpdateProductPrice(index, 'discount', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Amount</label>
                <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-sm font-medium">
                  ₹{product.totalAmount.toFixed(2)}
                </div>
              </div>
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => handleRemoveProduct(index)}
                  className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remove Product"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Grand Total */}
      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-gray-900">Grand Total:</span>
          <span className="text-2xl font-bold text-blue-600">₹{grandTotal.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default ProductPricing;