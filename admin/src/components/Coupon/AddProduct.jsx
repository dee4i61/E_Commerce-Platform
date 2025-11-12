'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Search, Package, X } from 'lucide-react';
import { fetchAllProductsWithoutFilter } from '@/services/products';

const AddProduct = ({ onProductSelect , product=null }) => {
  const [allProducts, setAllProducts] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Fetch products data
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetchAllProductsWithoutFilter();
      setAllProducts(response.results || []);
      console.log(product);
      setSelectedProduct(product)
    } catch (error) {
      console.error('Error fetching products:', error);
      setAllProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Flatten all subproducts for searching
  const getAllSubproducts = () => {
    const subproducts = [];
    allProducts.forEach(product => {
      if (product.subproduct && Array.isArray(product.subproduct)) {
        product.subproduct.forEach(sub => {
          subproducts.push({
            ...sub,
            mainProduct: {
              _id: product._id,
              title: product.title,
              category: product.category
            }
          });
        });
      }
    });
    return subproducts;
  };

  // Filter subproducts based on search term
  const filteredSubproducts = getAllSubproducts().filter(subproduct => {
    const searchLower = searchTerm.toLowerCase();
    return (
      subproduct.subtitle?.toLowerCase().includes(searchLower) ||
      subproduct.mainProduct.title?.toLowerCase().includes(searchLower) ||
      subproduct.sku?.toLowerCase().includes(searchLower) ||
      subproduct.mainProduct.category?.title?.toLowerCase().includes(searchLower)
    );
  });

  const handleProductSelect = (subproduct) => {
    setSelectedProduct(subproduct);
    setIsOpen(false);
    setSearchTerm('');
    
    // Call the callback function with selected product data
    if (onProductSelect) {
      onProductSelect({
        subproductId: subproduct._id,
        mainProductId: subproduct.mainProduct._id,
        productDetails: subproduct
      });
    }
  };

  const clearSelection = () => {
    setSelectedProduct(null);
    if (onProductSelect) {
      onProductSelect(null);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Select Product
      </label>
      
      <div className="relative" ref={dropdownRef}>
        {/* Selected Product Display */}
        {selectedProduct ? (
          <div className="w-full p-3 border border-gray-300 rounded-lg bg-white flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {selectedProduct.image && selectedProduct.image[0] ? (
                <img
                  src={selectedProduct.image[0].url}
                  alt={selectedProduct.subtitle}
                  className="w-10 h-10 object-cover rounded-md"
                />
              ) : (
                <div className="w-10 h-10 bg-gray-200 rounded-md flex items-center justify-center">
                  <Package className="w-5 h-5 text-gray-400" />
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {selectedProduct?.mainProduct?.title || selectedProduct.sku}
                </p>
                <p className="text-xs text-gray-500">
                  {selectedProduct.subtitle} • {formatPrice(selectedProduct.saleingPrice)}
                </p>
              </div>
            </div>
            <button
              onClick={clearSelection}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        ) : (
          /* Dropdown Trigger */
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="w-full p-3 border border-gray-300 rounded-lg bg-white text-left flex items-center justify-between hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            disabled={loading}
          >
            <span className={loading ? "text-gray-400" : "text-gray-500"}>
              {loading ? "Loading products..." : "Choose a product variant..."}
            </span>
            <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        )}

        {/* Dropdown Menu */}
        {isOpen && !selectedProduct && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-hidden">
            {/* Search Input */}
            <div className="p-3 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Products List */}
            <div className="max-h-64 overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center text-gray-500">
                  Loading products...
                </div>
              ) : filteredSubproducts.length > 0 ? (
                filteredSubproducts.map((subproduct) => (
                  <button
                    key={subproduct._id}
                    onClick={() => handleProductSelect(subproduct)}
                    className="w-full p-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none border-b border-gray-100 last:border-b-0 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      {subproduct.image && subproduct.image[0] ? (
                        <img
                          src={subproduct.image[0].url}
                          alt={subproduct.subtitle}
                          className="w-12 h-12 object-cover rounded-md"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 rounded-md flex items-center justify-center">
                          <Package className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {subproduct.mainProduct.title}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {subproduct.subtitle}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-sm font-semibold text-green-600">
                            {formatPrice(subproduct.saleingPrice)}
                          </span>
                          {subproduct.mrp > subproduct.saleingPrice && (
                            <span className="text-xs text-gray-400 line-through">
                              {formatPrice(subproduct.mrp)}
                            </span>
                          )}
                          {subproduct.discount > 0 && (
                            <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded">
                              {subproduct.discount}% OFF
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500">
                  {searchTerm ? 'No products found matching your search' : 'No products available'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Selected Product Info */}
      {selectedProduct && (
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-600 font-medium">Selected Product Details:</p>
          <p className="text-sm text-blue-800 mt-1">
            <strong>ID:</strong> {selectedProduct._id}
          </p>
          <p className="text-sm text-blue-800">
            <strong>SKU:</strong> {selectedProduct.sku}
          </p>
          <p className="text-sm text-blue-800">
            <strong>SaleingPrice:</strong> {selectedProduct.saleingPrice}
          </p>
        </div>
      )}
    </div>
  );
};

export default AddProduct;