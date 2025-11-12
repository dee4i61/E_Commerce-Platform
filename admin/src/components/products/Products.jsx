"use client";

import React, { useEffect, useState } from 'react';
import { Search, Plus, Edit2, Trash2, Eye, Package, Filter, Grid, List, ChevronLeft, ChevronRight, ListCheck, ShieldBan, ShieldCheck, Upload } from 'lucide-react';
import { deleteProductById, fetchAllActiveCategory, fetchAllCategory, fetchAllProducts } from '@/services/products';
import ProductDetailModal from './ProductDetailModal'; // Import the modal component
import { toast } from '../Tost/Tost';
import ProductEditModal from './ProductEditModal';
import CategoryManagementModal from './CategoryManagementModal';
import AddProductModal from './AddProductModal';
import BulkImportProductsModal from './BulkImportProductsModal';



const AdminProductPage = () => {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(2);
  const [loading, setLoading] = useState(false);
  const [limit] = useState(10);
  const [categories, setCategories] = useState(['all']);
  
  // Modal states
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  //edit moderl states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isBulkImportModalOpen, setIsBulkImportModalOpen] = useState(false);

  const fetchProducts = async (page = 1, search = '', category = 'all') => {
    try {
      const response = await fetchAllProducts({page ,search ,category, limit});
      setProducts(response.results);

      console.log("response::",response);
      
      
      // Calculate total pages - you might need to add totalCount to your backend response
      
       
        const tPages = Math.ceil(response.total / response.limit);
        setTotalPages(tPages);
      
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategory = async () =>{
    try {
      const res = await fetchAllActiveCategory();
      setCategories(res.categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  }

  useEffect(() => {
    setLoading(true);
    setProducts([]);
    setTimeout(() => {
       fetchProducts(currentPage,searchTerm, selectedCategory);
    }, 2000);
  }, [currentPage,searchTerm,selectedCategory]);

  useEffect(()=>{
    fetchProducts(currentPage,searchTerm, selectedCategory);
  },[isEditModalOpen, isAddProductModalOpen, isCategoryModalOpen]);

  useEffect(()=>{
    fetchCategory();
  },[])

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
      setCurrentPage(newPage);
    }
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleAddProduct = () => {
    setIsAddProductModalOpen(true);
  };

  const handleEditProduct = (productId) => {
    setIsEditModalOpen(true);
    setProductToEdit(productId);
  };

  const handleDeleteProduct = async (productId) => {
    // Close modal if open
    try {
      const res = await deleteProductById(productId)
      toast.success(res.message,3000);
      fetchProducts(currentPage, searchTerm, selectedCategory);
    } catch (error) {
      console.error("Error deleting product:", error); 
    }
    setIsModalOpen(false);
    // Add your delete logic here
    
  };

  const handleViewProduct = (productId) => {
    console.log('View product:', productId);
    // Find the product and open modal
    const product = products.find(p => p._id === productId);
    if (product) {
      setSelectedProduct(product);
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  // Add this function to handle modal close
  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setProductToEdit(null);
  };

  const getProductImage = (product) => {
    if (product.subproduct && product.subproduct.length > 0) {
      const firstSubproduct = product.subproduct[0];
      if (firstSubproduct.image && firstSubproduct.image.length > 0) {
        return firstSubproduct.image[0]?.url;
      }
    }
    
    if (product.image && product.image.length > 0) {
      return product.image[0]?.url;
    }
    
    return null;
  };

  const renderPaginationNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 py-2 text-sm font-medium rounded-md ${
            i === currentPage
              ? 'bg-blue-600 text-white'
              : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
          }`}
        >
          {i}
        </button>
      );
    }
    
    return pages;
  };

  const ProductCard = ({ product }) => {
    const productImage = getProductImage(product);
   
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 overflow-hidden">
        {/* Product Image */}
        <div className="h-48 bg-gray-100 relative overflow-hidden">
          {productImage ? (
            <img
              src={productImage}
              alt={product.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div className={`${productImage ? 'hidden' : 'flex'} w-full h-full items-center justify-center bg-gray-100`}>
            <Package className="w-12 h-12 text-gray-400" />
          </div>
          
          {/* Bestseller badge - top left */}
          {product.bestSaling && (
            <div className="absolute top-3 left-3">
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                ⭐ Bestseller
              </span>
            </div>
          )}
          
          {/* Status indicator overlay - top right */}
          <div className="absolute top-3 right-3">
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              product.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {product.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
        
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">{product.title}</h3>
              <p className="text-sm text-gray-500 mb-2">SKU: {product.sku}</p>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {product.category?.title || 'Uncategorized'}
              </span>
            </div>
          </div>
         
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>
         
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-lg font-bold text-gray-900">₹{product.minPrice}</span>
              {product.minPrice !== product.maxPrice && (
                <span className="text-gray-500 ml-1">- ₹{product.maxPrice}</span>
              )}
            </div>
            <div className="text-sm text-gray-500">
              {product.subproduct?.length || 0} variants
            </div>
          </div>
         
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <button
              onClick={() => handleViewProduct(product._id)}
              className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span className="text-sm">View</span>
            </button>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleEditProduct(product.customUrl)}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Edit2 className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleDeleteProduct(product._id)}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm text-black-600 hover:bg-red-50 rounded-lg transition-colors"
              >
               {product.isActive ? <ShieldBan className="w-4 h-4" /> : <ShieldCheck className='w-4 h-4' />}
                <span>{product.isActive ? 'Deactivate' : 'Activate'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ProductTableRow = ({ product }) => {
    const productImage = getProductImage(product);
    
    return (
      <tr className="hover:bg-gray-50 transition-colors">
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center">
            <div className="flex-shrink-0 w-12 h-12">
              {productImage ? (
                <img
                  src={productImage}
                  alt={product.title}
                  className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div className={`${productImage ? 'hidden' : 'flex'} w-12 h-12 bg-gray-100 rounded-lg items-center justify-center`}>
                <Package className="w-5 h-5 text-gray-600" />
              </div>
            </div>
            <div className="ml-4">
              <div className="text-sm font-medium text-gray-900">{product.title}</div>
              <div className="text-sm text-gray-500">{product.sku}</div>
            </div>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {product.category?.title || 'Uncategorized'}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
             ${product.bestSaling?'bg-yellow-200':"bg-gray-100"} text-blue-800`}>
            {product.bestSaling ? "Bestselling" :'Not Bestselling'}
          </span>
        </td>
        
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
          ₹{product.minPrice} {product.minPrice !== product.maxPrice && `- ₹${product.maxPrice}`}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
          {product.subproduct?.length || 0} variants
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            product.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {product.isActive ? 'Active' : 'Inactive'}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
          <div className="flex items-center justify-end space-x-2">
            <button
              onClick={() => handleViewProduct(product._id)}
              className="text-gray-600 hover:text-blue-600 transition-colors p-1 rounded hover:bg-gray-100"
              title="View Product"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleEditProduct(product.customUrl)}
              className="text-blue-600 hover:text-blue-800 transition-colors p-1 rounded hover:bg-blue-50"
              title="Edit Product"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleDeleteProduct(product._id)}
              className="text-red-600 hover:text-red-800 transition-colors p-1 rounded hover:bg-red-50"
              title="Delete Product"
            >
              {product.isActive ? <ShieldBan className="w-4 h-4" /> : <ShieldCheck className='w-4 h-4' />}
            </button>
          </div>
        </td>
      </tr>
    );
  };

  const PaginationControls = () => (
    <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-b-xl">
      <div className="flex-1 flex justify-between sm:hidden">
        <button
          onClick={handlePrevious}
          disabled={currentPage === 1}
          className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
      <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-700">
            Showing page <span className="font-medium">{currentPage}</span> of{' '}
            <span className="font-medium">{totalPages}</span>
            {loading && <span className="ml-2 text-blue-600">Loading...</span>}
          </p>
        </div>
        <div>
          <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
            <button
              onClick={handlePrevious}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            
            {renderPaginationNumbers()}
            
            <button
              onClick={handleNext}
              disabled={currentPage === totalPages}
              className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="flex items-center justify-between h-16">
      <div className="flex items-center space-x-4">
        <Package className="w-8 h-8 text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500">Manage your product inventory</p>
        </div>
      </div>
      <div className="flex items-center space-x-3">
        <button
          onClick={handleAddProduct}
          className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Main Product
        </button>
        <button
  onClick={() => setIsBulkImportModalOpen(true)}
  className="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-colors duration-200"
>
  <Upload className="w-5 h-5 mr-2" />
  Bulk Import
</button>

      </div>
      
    </div>
  </div>
      </div>

     {/* Filters and Search */}
<div className="w-full    py-6">
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
      <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full sm:w-64"
          />
        </div>

        {/* Category Filter with Add Button */}
        <div className="flex items-center space-x-2">
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value='all'>
                All Categories
              </option>
              {categories.map(category => (
                <option key={category._id} value={category._id}>
                  {category.title}
                </option>
              ))}
            </select>
            <Filter className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
          </div>
          
          {/* Add Category Button */}
          <button
            onClick={()=>{setIsCategoryModalOpen(true)}}
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 hover:border-green-300 transition-colors duration-200 cursor-pointer"
            title="Add new category"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Categories
          </button>
        </div>
      </div>

      {/* View Mode Toggle */}
      <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setViewMode('grid')}
          className={`p-2 rounded-md transition-colors ${
            viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Grid className="w-4 h-4" />
        </button>
        <button
          onClick={() => setViewMode('table')}
          className={`p-2 rounded-md transition-colors ${
            viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <List className="w-4 h-4" />
        </button>
      </div>
    </div>
  </div>

  {/* Results Summary */}

  {/* Loading State */}
  {loading  && (
    <div className="text-center py-12">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
      <p className="text-gray-500">Loading products...</p>
    </div>
  )}

  {/* Product Grid/Table */}
  {!loading || products.length > 0 ? (
    <>
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {products.map(product => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bestselling
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price Range
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Variants
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.map(product => (
                <ProductTableRow key={product._id} product={product} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && <PaginationControls />}
    </>
  ) : null}

  {/* No Products Found */}
  {!loading && products.length === 0 && (
    <div className="text-center py-12">
      <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
      <p className="text-gray-500 mb-6">Try adjusting your search or filter criteria</p>
    </div>
  )}
</div>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onEdit={handleEditProduct}
        onDelete={handleDeleteProduct}
      />


      {/* Product Edit Modal */}
      <ProductEditModal
        productid={productToEdit}
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        categories={categories}
      />

       {/* Product Add Modal */}
      <AddProductModal
        isOpen={isAddProductModalOpen}
        onClose={() => setIsAddProductModalOpen(false)}
        categories={categories}
      />

      <CategoryManagementModal
        isOpen={isCategoryModalOpen}
        onClose={() => {
          setIsCategoryModalOpen(false)
          fetchCategory()}
         }
      />

      <BulkImportProductsModal
  isOpen={isBulkImportModalOpen}
  onClose={() => setIsBulkImportModalOpen(false)}
  onImportSuccess={() => {
    fetchProducts(currentPage, searchTerm, selectedCategory);
    fetchCategory();
  }}
/>


    </div>
  );
};

export default AdminProductPage;