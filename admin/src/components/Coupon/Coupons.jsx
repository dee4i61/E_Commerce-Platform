"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Copy,
  Calendar,
  DollarSign,
  Tag,
  Eye,
  EyeOff,
  ReceiptIndianRupee,
  Loader2,
  BadgeIndianRupee,
  IndianRupee,
  Gift,
  Search,
  Filter,
  ChevronDown,
  Type,
  Notebook,
  Clock,
} from "lucide-react";
import {} from "lucide-react";

import AddCouponForm from "./AddCouponForm";
import { getAllCoupons, toggleCouponActive } from "@/services/coupon";
import { toast } from "../Tost/Tost";
import EditCouponForm from "./EditCouponForm";
import { fetchAllCategory } from "@/services/products";
import AdminPagination from "./AdminPagination";

// Main Coupon Manager Component
const CouponManager = () => {
  const [coupons, setCoupons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [totalCoupons , setTotalCoupons]  = useState(0);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [searchTerm, setSearchTerm] = useState({
    code : "",
    category : "",
    discountType : "",
    isExpiry : null ,
    startDate : null,
    endDate : null,
    page : 1,

  });
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [ categories ,setCategories] = useState([])
  const [showDateRange ,setShowDateRange] =useState(false)


  



  const fetchCoupons = async (searchTerm) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getAllCoupons(searchTerm);
      setCoupons(response.coupons || []);
      setTotalCoupons(response.total)
    } catch (err) {
      console.error("Error fetching coupons:", err);
      setError("Failed to load coupons. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategory = async () => {
        try {
          const res = await fetchAllCategory();
          setCategories(res.categories);
        } catch (error) {
          console.error("Error fetching categories:", error);
        }
      };
    
      useEffect(() => {
        fetchCategory();
      }, []);

  // Fetch coupons on component mount
  useEffect(() => {
    fetchCoupons(searchTerm);
  }, [isAddFormOpen, isEditFormOpen, searchTerm]);

    const handleChange = (e) => {
      const { name, value } = e.target;

      setSearchTerm(prev => ({
        ...prev,
        [name]: value
      }));
    };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const isExpired = (dateString) => {
    return new Date(dateString) < new Date();
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  const toggleCouponStatus = async (id, status) => {
    try {
      const response = await toggleCouponActive(id, { isActive: !status });
      if (response.message) {
        toast.success(response.message);
        fetchCoupons();
      }
    } catch (error) {
      console.error("Error toggling coupon status:", error);
      setError("Failed to update coupon status. Please try again.");
    }
  };

  const handleRefresh = () => {
    fetchCoupons();
  };

  const handlePageChange = (page)=>{
    setSearchTerm(prev => ({
        ...prev,
        page: page
      }));
  }

 

  // Loading skeleton component
  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
        >
          <div className="p-6 animate-pulse">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center">
                <div className="w-9 h-9 bg-gray-200 rounded-lg"></div>
                <div className="ml-3">
                  <div className="h-5 w-20 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 w-12 bg-gray-200 rounded"></div>
                </div>
              </div>
              <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
            </div>

            <div className="bg-gray-100 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-center">
                <div className="w-8 h-8 bg-gray-200 rounded mr-2"></div>
                <div>
                  <div className="h-8 w-16 bg-gray-200 rounded mb-1"></div>
                  <div className="h-4 w-20 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              {[1, 2, 3].map((j) => (
                <div key={j} className="flex justify-between items-center">
                  <div className="h-4 w-20 bg-gray-200 rounded"></div>
                  <div className="h-4 w-16 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <div className="flex-1 h-8 bg-gray-200 rounded-lg"></div>
              <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
              <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );


  

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-4">
                <ReceiptIndianRupee className="w-8 h-8 text-blue-600" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Coupon Management
                  </h1>
                  <p className="text-sm text-gray-500">
                    Manage your e-commerce discount coupons
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setIsAddFormOpen(true)}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Coupon
                </button>
              </div>
            </div>
          </div>
        </div>

      {/* Compact Search and Filter Bar */}
<div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6 backdrop-blur-sm mt-6">
  {/* Main Search Bar */}
  <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
    {/* Primary Search Input */}
    <div className="flex-1 relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
      <input
        id="code"
        name="code"
        type="text"
        placeholder="Search coupons, brands, or descriptions..."
        value={searchTerm.code}
        onChange={(e) => handleChange(e)}
        className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-gray-50/50 focus:bg-white text-gray-900 placeholder-gray-400 text-sm"
      />
      {searchTerm.code && (
        <button
          onClick={() => setSearchTerm(prev => ({ ...prev, code: '' }))}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>

    {/* Filter Controls */}
    <div className="flex flex-wrap lg:flex-nowrap gap-2 lg:gap-3">
      {/* Category Filter */}
      <div className="relative min-w-[140px]">
        <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
        <select
          id="category"
          name="category"
          value={searchTerm.category}
          onChange={(e) => handleChange(e)}
          className="w-full appearance-none pl-9 pr-8 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-gray-50/50 focus:bg-white text-gray-700 text-sm cursor-pointer"
        >
          <option value="all">All Categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.title}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
      </div>

      {/* Discount Type Filter */}
      <div className="relative min-w-[130px]">
        <Notebook className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
        <select
          id="discountType"
          name="discountType"
          value={searchTerm.discountType}
          onChange={(e) => handleChange(e)}
          className="w-full appearance-none pl-9 pr-8 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-gray-50/50 focus:bg-white text-gray-700 text-sm cursor-pointer"
        >
          <option value="all">All Types</option>
          <option value="percentage">% Off</option>
          <option value="flat">Fixed</option>
          <option value="product">Gifts</option>
        </select>
        <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
      </div>

      {/* Status Filter */}
      <div className="relative min-w-[110px]">
        <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
        <select
          id="isExpiry"
          name="isExpiry"
          value={searchTerm.isExpiry}
          onChange={(e) => handleChange(e)}
          className="w-full appearance-none pl-9 pr-8 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-gray-50/50 focus:bg-white text-gray-700 text-sm cursor-pointer"
        >
          <option value="all">All Status</option>
          <option value="false">Active</option>
          <option value="true">Expired</option>
        </select>
        <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
      </div>

      {/* Date Range Toggle */}
      <button
        onClick={() => setShowDateRange(!showDateRange)}
        className={`flex items-center gap-2 px-3 py-3 rounded-lg transition-all duration-200 text-sm font-medium border ${
          showDateRange || searchTerm.startDate || searchTerm.endDate
            ? 'bg-blue-50 border-blue-200 text-blue-700'
            : 'border-gray-200 text-gray-600 hover:bg-gray-50'
        }`}
      >
        <Calendar className="w-4 h-4" />
        <span className="hidden sm:inline">Dates</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${showDateRange ? 'rotate-180' : ''}`} />
      </button>

      {/* Action Buttons */}
      <div className="flex gap-2">
        <button 
          onClick={() => {
            setSearchTerm({
              code: '',
              category: '',
              discountType: '',
              isExpiry: '',
              startDate: '',
              endDate: ''
            });
            setShowDateRange(false);
          }}
          className="flex items-center justify-center p-3 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-all duration-200 border border-gray-200"
          title="Reset Filters"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
        
        
      </div>
    </div>
  </div>

  {/* Expandable Date Range Section */}
  {showDateRange && (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Start Date */}
        <div className="relative">
          <label className="block text-xs font-medium text-gray-600 mb-1">Valid From</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              id="startDate"
              name="startDate"
              type="date"
              value={searchTerm.startDate}
              onChange={(e) => handleChange(e)}
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white text-gray-700 text-sm"
            />
          </div>
        </div>

        {/* End Date */}
        <div className="relative">
          <label className="block text-xs font-medium text-gray-600 mb-1">Valid Until</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              id="endDate"
              name="endDate"
              type="date"
              value={searchTerm.endDate}
              onChange={(e) => handleChange(e)}
              className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 bg-white text-gray-700 text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  )}

  {/* Active Filters Indicator */}
  {(searchTerm.code || searchTerm.category !== 'all' || searchTerm.discountType !== 'all' || 
    searchTerm.isExpiry !== 'all' || searchTerm.startDate || searchTerm.endDate) && (
    <div className="mt-3 pt-3 border-t border-gray-100">
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-2 text-gray-600">
          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
          {Object.values(searchTerm).filter(val => val && val !== 'all').length} filter(s) active
        </span>
        <button 
          onClick={() => {
            setSearchTerm({
              code: '',
              category: 'all',
              discountType: 'all',
              isExpiry: 'all',
              startDate: '',
              endDate: ''
            });
            setShowDateRange(false);
          }}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          Clear all
        </button>
      </div>
    </div>
  )}
</div>

        {/* Error Message */}
        {error && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
                <div className="ml-auto pl-3">
                  <button
                    onClick={handleRefresh}
                    className="text-sm text-red-600 hover:text-red-500 font-medium"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && <LoadingSkeleton />}

        {/* Coupons Grid */}
        {!isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            { coupons.map((coupon) => (
              <div
                key={coupon._id}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Tag className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="ml-3">
                        <h3 className="text-lg font-bold text-gray-900">
                          {coupon.code}
                        </h3>
                        <button
                          onClick={() => copyToClipboard(coupon.code)}
                          className="text-sm text-blue-600 hover:text-blue-800 flex items-center mt-1"
                        >
                          <Copy className="w-3 h-3 mr-1" />
                          Copy
                        </button>
                      </div>
                    </div>

                    
                      
                       
                    
                     <div className="flex items-center gap-2">
                      {coupon.isExpired ? (
                        <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                          Expired
                        </span>
                      ) : (
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${
                            coupon.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {coupon.isActive ? "Active" : "Inactive"}
                        </span>

    
                      )}
                       <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${
                            coupon.isPrivate
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {coupon.isPrivate ? "Private" : "Public"}
                        </span>
                      
                    </div>
                  </div>

                  {/* Discount Info - Different UI for each type */}
                  {coupon.discountType === "product" ? (
                    // Gift Product Display
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center mb-3">
                        <Gift className="w-6 h-6 text-purple-600 mr-2" />
                        <h4 className="text-lg font-semibold text-gray-900">
                          Free Gift Product
                        </h4>
                      </div>

                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <img
                            src={coupon.giftProduct.image[0]?.url}
                            alt={coupon.giftProduct.sku}
                            className="w-16 h-16 object-cover rounded-lg border"
                          />
                        </div>
                        <div className="flex-1">
                          <h5 className="font-medium text-gray-900 text-sm">
                            {coupon.giftProduct.sku}
                          </h5>
                          <p className="text-xs text-gray-600 mt-1">
                            {coupon.giftProduct.subtitle}
                          </p>
                          <div className="flex items-center mt-2">
                            <span className="text-sm font-semibold text-green-600">
                              ₹{coupon.giftProduct.saleingPrice}
                            </span>
                            <span className="text-xs text-gray-500 line-through ml-2">
                              ₹{coupon.giftProduct.mrp}
                            </span>
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded ml-2">
                              {coupon.giftProduct.discount}% OFF
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Percentage/Flat Discount Display
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center justify-center">
                        <IndianRupee className="w-8 h-8 text-blue-600 mr-2" />
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">
                            {coupon.discountType === "percentage"
                              ? `${coupon.discountValue}%`
                              : `₹${coupon.discountValue}`}
                          </p>
                          <p className="text-sm text-gray-600">
                            {coupon.discountType === "percentage"
                              ? "Percentage Off"
                              : "Flat Discount"}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Categories */}
                  {coupon.category && coupon.category.length > 0 && (
                    <div className="mb-4">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">
                        Applicable Categories:
                      </h5>
                      <div className="flex flex-wrap gap-2">
                        {coupon.category.map((cat) => (
                          <div
                            key={cat._id}
                            className="flex items-center bg-gray-50 rounded-lg px-3 py-2"
                          >
                            <img
                              src={cat.image.url}
                              alt={cat.title}
                              className="w-4 h-4 object-cover rounded mr-2"
                            />
                            <span className="text-xs text-gray-700">
                              {cat.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Details */}
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        Min. Purchase:
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        ₹{coupon.min_Purchase_Amount}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Max Uses:</span>
                      <span className="text-sm font-medium text-gray-900">
                        {coupon.useCount}/{coupon.maxCouponUse}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Expires:</span>
                      <span
                        className={`text-sm font-medium ${
                          isExpired(coupon.expiry)
                            ? "text-red-600"
                            : "text-gray-900"
                        }`}
                      >
                        {formatDate(coupon.expiry)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Max Use Per User:</span>
                      <span className="text-sm font-medium text-gray-900">
                        {coupon.maxUsePerUser}
                      </span>
                    </div>


                     <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Created:</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatDate(coupon.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Usage Progress Bar (for visual representation) */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-600">
                        Usage Progress
                      </span>
                      <span className="text-xs text-gray-600">
                        {Math.round(
                          (coupon.useCount / coupon.maxCouponUse) * 100
                        )}
                        %
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${
                            (coupon.useCount / coupon.maxCouponUse) * 100
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        toggleCouponStatus(coupon._id, coupon.isActive)
                      }
                      className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                        coupon.isActive
                          ? "bg-red-100 text-red-700 hover:bg-red-200"
                          : "bg-green-100 text-green-700 hover:bg-green-200"
                      }`}
                    >
                      {coupon.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      onClick={() => {
                        setSelectedCoupon(coupon);
                        setIsEditFormOpen(true);
                      }}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && coupons.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
            <Tag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No coupons found
            </h3>
            <p className="text-gray-600">
              Try adjusting your search or filter criteria
            </p>
          </div>
        )}

          {/* Pagination */}
        <AdminPagination
          totalCount={totalCoupons}
          itemsPerPage={10}
          currentPage={searchTerm.page}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Add Coupon Modal */}
      <AddCouponForm
        isOpen={isAddFormOpen}
        onClose={() => setIsAddFormOpen(false)}
      />

      {/* Edit Coupon Modal */}
      <EditCouponForm
        isOpen={isEditFormOpen}
        onClose={() => setIsEditFormOpen(false)}
        data={selectedCoupon}
      />
    </div>
  );
};

export default CouponManager;
