import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Plus, Package, Tag } from 'lucide-react';
import { fetchAllProducts, fetchAllProductsWithoutFilter } from '@/services/products';

const FrequentlyBoughtTogetherField = ({
  selectedProducts = [],
  onProductsChange,
  currentProductId = null,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);
  const [allProducts, setAllProducts] = useState([]);

  // Transform incoming selectedProducts to the component's expected format
  const transformedSelectedProducts = React.useMemo(() => {
    return selectedProducts.map((product) => {
      const mainProduct = product.mainProductId || {};
      const subProduct = product.subProductId || {};

      return {
        id: subProduct._id
          ? `${mainProduct._id}-${subProduct._id}`
          : mainProduct._id,
        mainProductId: mainProduct._id || null,
        subProductId: subProduct._id || null,
        title: subProduct.subtitle
          ? `${mainProduct.title || 'Unknown Product'} - ${subProduct.subtitle}`
          : mainProduct.title || 'Unknown Product',
        mainTitle: mainProduct.title || 'Unknown Product',
        subTitle: subProduct.subtitle || null,
        type: subProduct._id ? 'subproduct' : 'main',
        category: mainProduct.category?.title || 'Uncategorized',
        price: subProduct.saleingPrice || mainProduct.minPrice || 0,
        mrp: subProduct.mrp || mainProduct.maxPrice || 0,
        discount: subProduct.discount || 0,
        image: subProduct.image?.[0]?.url || null,
        sku: subProduct.sku || mainProduct.sku || 'Unknown SKU',
      };
    });
  }, [selectedProducts]);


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
      if (product._id === currentProductId) return;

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
            discount: subProduct.discount || 0,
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
  }, [allProducts, currentProductId]);

  // Filter products based on search term
  const filteredProducts = React.useMemo(() => {
    if (!searchTerm) return flattenedProducts;

    return flattenedProducts.filter(
      (product) =>
        product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.mainTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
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
    const isAlreadySelected = transformedSelectedProducts.some(
      (p) => p.id === product.id,
    );

    if (!isAlreadySelected) {
      // Transform the selected product back to the expected backend format
      const newProduct = {
        mainProductId: {
          _id: product.mainProductId,
          title: product.mainTitle,
          sku: product.sku,
          minPrice: product.price,
          maxPrice: product.mrp,
        },
        subProductId: product.subProductId
          ? {
              _id: product.subProductId,
              subtitle: product.subTitle,
              image: product.image ? [{ url: product.image }] : [],
              sku: product.sku,
              saleingPrice: product.price,
              discount: product.discount,
            }
          : null,
        _id: product.id,
      };

      onProductsChange([...selectedProducts, newProduct]);
    }

    setSearchTerm('');
    setIsDropdownOpen(false);
  };

  const handleProductRemove = (productId) => {
    onProductsChange(selectedProducts.filter((p) => {
      const id = p.subProductId
        ? `${p.mainProductId._id}-${p.subProductId._id}`
        : p.mainProductId._id;
      return id !== productId;
    }));
  };

  const handleDropdownToggle = () => {
    setIsDropdownOpen(!isDropdownOpen);
    if (!isDropdownOpen) {
      setSearchTerm('');
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Frequently Bought Together (Optional)
      </label>

      {/* Selected Products Display */}
      {transformedSelectedProducts.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs font-medium text

-gray-600">Selected Products:</span>
          <div className="flex flex-wrap gap-2">
            {transformedSelectedProducts.map((product) => (
              <div
                key={product.id}
                className="inline-flex items-center gap-2 bg-blue-50 text-blue-800 px-3 py-1.5 rounded-full text-sm border border-blue-200"
              >
                {product.type === 'subproduct' ? (
                  <Package className="w-3 h-3" />
                ) : (
                  <Tag className="w-3 h-3" />
                )}
                <span className="max-w-40 truncate">{product.title}</span>
                {product.price > 0 && (
                  <span className="text-xs font-semibold text-green-600">
                    ₹{product.price}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleProductRemove(product.id)}
                  className="text-blue-600 hover:text-blue-800 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dropdown Container */}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={handleDropdownToggle}
          className="w-full flex items-center justify-between px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white hover:bg-gray-50 transition-colors"
        >
          <span className="text-gray-700 flex items-center">
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </span>
          <Search className="w-4 h-4 text-gray-400" />
        </button>

        {/* Dropdown Menu */}
        {isDropdownOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-64 overflow-hidden">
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
                  const isSelected = transformedSelectedProducts.some(
                    (p) => p.id === product.id,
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
                              <Package
                                className={`w-4 h-4 ${product.type === 'subproduct' ? 'text-purple-600' : 'text-blue-600'}`}
                              />
                            ) : (
                              <Tag
                                className={`w-4 h-4 ${product.type === 'subproduct' ? 'text-purple-600' : 'text-blue-600'}`}
                              />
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
                          <span className="text-xs text-gray-500">{product.category}</span>
                          {product.price > 0 && (
                            <>
                              <span className="text-xs text-gray-400">•</span>
                              <span className="text-xs font-medium text-green-600">
                                ₹{product.price}
                              </span>
                              {product.mrp > product.price && (
                                <span className="text-xs text-gray-400 line-through">
                                  ₹{product.mrp}
                                </span>
                              )}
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

      {/* Help Text */}
      <p className="text-xs text-gray-500">
        Select products that are frequently bought together with this item. This helps with cross-selling and recommendations.
      </p>
    </div>
  );
};

export default FrequentlyBoughtTogetherField;