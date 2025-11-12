'use client'

import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Building2, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  Eye,
  Search,
  Filter,
  Download,
  ShoppingBag,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { getAllUsersWithDetails } from '@/services/users';

const UserManagement = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUserData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAllUsersWithDetails();
     
     if(res.message){
  setUserData(res);
     } 
     
      
      
    } catch (error) {
      console.log(error);
      setError('Error fetching user data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUserData();
  }, []);

  // Safely create allUsers array with null checks
  const allUsers = userData ? [
    ...(userData.b2cUsers?.map(user => ({ ...user, type: 'B2C' })) || []),
    ...(userData.b2bUsers?.map(user => ({ ...user, type: 'B2B' })) || [])
  ] : [];

  const filteredUsers = allUsers.filter(user => {
    // Add safety checks for user properties
    if (!user?.user?.fullname || !user?.user?.email) return false;
    
    const matchesSearch = `${user.user.fullname.firstname || ''} ${user.user.fullname.lastname || ''}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'b2c') return user.type === 'B2C' && matchesSearch;
    if (activeTab === 'b2b') return user.type === 'B2B' && matchesSearch;
    if (activeTab === 'active') return user.user.isActive && matchesSearch;
    if (activeTab === 'inactive') return !user.user.isActive && matchesSearch;
    return matchesSearch;
  });

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

 const UserDetailModal = ({ user, onClose }) => {
  if (!user) return null;

  console.log("USer::",user)

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'delivered':
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img
                src={user.user.profile?.url || '/user.png'}
                alt={`${user.user.fullname?.firstname || ''} ${user.user.fullname?.lastname || ''}`}
                className="w-16 h-16 rounded-full object-cover"
                onError={(e) => {
                  e.target.src = '/user.png';
                }}
              />
              <div>
                <h2 className="text-2xl font-bold text-gray-900 capitalize">
                  {user.user.fullname?.firstname || ''} {user.user.fullname?.lastname || ''}
                </h2>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    user.customer_type === 'b2b' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {user.customer_type?.toUpperCase()} Customer
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    user.user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {user.user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700">{user.user.email || 'N/A'}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700">{user.user.phoneNo || 'N/A'}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-700">Joined {formatDate(user.user.createdAt)}</span>
                </div>
                {user.user.updatedAt && (
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-700">Last Updated {formatDate(user.user.updatedAt)}</span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Address</h3>
              {user.user.address && user.user.address.length > 0 ? (
                user.user.address.map((addr, index) => (
                  <div key={index} className="flex items-start space-x-3 mb-4">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-gray-700 capitalize">
                        {addr.addressinfo?.street || ''}, {addr.addressinfo?.city || ''}
                      </p>
                      <p className="text-gray-700 capitalize">
                        {addr.addressinfo?.state || ''}, {addr.addressinfo?.country || ''}
                      </p>
                      <p className="text-gray-700">{addr.addressinfo?.pincode || ''}</p>
                      <span className="text-xs text-gray-500 capitalize">({addr.addresstype || 'default'})</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No address available</p>
              )}
            </div>
          </div>

          {/* B2B Specific Information */}
          {user.customer_type === 'b2b' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Business Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Building2 className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Company Name</p>
                    <p className="text-gray-700 font-medium">{user.user.companyname || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <FileText className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">GST Number</p>
                    <p className="text-gray-700 font-medium">{user.user.gstnumber || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Activity Summary */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center space-x-2">
                  <ShoppingBag className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">Orders</span>
                </div>
                <p className="text-2xl font-bold text-blue-900 mt-2">
                  {user.orders?.length || 0}
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-green-900">Queries</span>
                </div>
                <p className="text-2xl font-bold text-green-900 mt-2">
                  {user.queries?.length || 0}
                </p>
              </div>
              {user.customer_type === 'b2b' && (
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium text-purple-900">RFQs</span>
                  </div>
                  <p className="text-2xl font-bold text-purple-900 mt-2">
                    {user.rfqs?.length || 0}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Orders Details */}
          {user.orders && user.orders.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order History</h3>
              <div className="space-y-4">
                {user.orders.map((order, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-gray-900">Order #{order._id?.slice(-8)}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {order.orderStatus || 'unknown'}
                        </span>
                        {order.cancelledBy && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Cancelled by {order.cancelledBy}
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-gray-500">{formatDate(order.createdAt)}</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-3">
                      <div>
                        <p className="text-xs text-gray-500">Total Price</p>
                        <p className="font-medium text-gray-900">{formatCurrency(order.totalAmount)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Payable Amount</p>
                        <p className="font-medium text-gray-900">{formatCurrency(order.payableAmount)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Payment Status</p>
                        <p className={`font-medium ${order.paymentInfo.status === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                          {order.paymentInfo.status || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Products</p>
                        <p className="font-medium text-gray-900">{order.items?.length || 0} items</p>
                      </div>
                    </div>

                    {order.coupons && (
                      <div className="mt-3 p-2 bg-green-50 rounded">
                        <p className="text-xs text-green-700">
                          Coupon Applied: {order.coupons.code} ({order.coupons.discountType== 'product' ? 'gift' :'₹'+ order.discountAmount + ' off' } )
                        </p>
                      </div>
                    )}

                    {order.cancelledAt && (
                      <div className="mt-2">
                        <p className="text-xs text-red-600">Cancelled on {formatDate(order.cancelledAt)}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Queries Details */}
          {user.queries && user.queries.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Query History</h3>
              <div className="space-y-4">
                {user.queries.map((query, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-gray-900">Query #{query._id?.slice(-8)}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          query.isresolve ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {query.isresolve ? 'Resolved' : 'Pending'}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">{formatDate(query.createdAt)}</span>
                    </div>
                    
                    <div className="mb-3">
                      <p className="text-sm text-gray-700 mb-2"><strong>Message:</strong></p>
                      <p className="text-sm text-gray-600 bg-white p-2 rounded border">{query.message}</p>
                    </div>

                    {query.images && query.images.length > 0 && (
                      <div className="mb-3">
                        <p className="text-sm text-gray-700 mb-2"><strong>Attached Images:</strong></p>
                        <div className="flex flex-wrap gap-2">
                          {query.images.map((img, imgIndex) => (
                            <img
                              key={imgIndex}
                              src={img.url}
                              alt={`Query image ${imgIndex + 1}`}
                              className="w-20 h-20 object-cover rounded border"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {query.isresolve && query.res_message && (
                      <div className="mt-3 p-3 bg-green-50 rounded">
                        <p className="text-sm text-green-700 mb-1"><strong>Resolution:</strong></p>
                        <p className="text-sm text-green-600">{query.res_message}</p>
                        {query.resAt && (
                          <p className="text-xs text-green-500 mt-1">Resolved on {formatDate(query.resAt)}</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* RFQ Details for B2B */}
          {user.customer_type === 'b2b' && user.rfqs && user.rfqs.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">RFQ History</h3>
              <div className="space-y-4">
                {user.rfqs.map((rfq, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-gray-900">{rfq.req_id || 'N/A'}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(rfq.status)}`}>
                          {rfq.status || 'unknown'}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">{formatDate(rfq.createdAt)}</span>
                    </div>
                    
                    <div className="mb-3">
                      <p className="text-sm text-gray-700">
                        <strong>Products:</strong> {rfq.product?.length || 0} items
                      </p>
                      {rfq.updatedAt !== rfq.createdAt && (
                        <p className="text-xs text-gray-500 mt-1">
                          Last updated: {formatDate(rfq.updatedAt)}
                        </p>
                      )}
                    </div>

                    {rfq.product && rfq.product.length > 0 && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-gray-700 mb-2">Product Details:</p>
                        <div className="space-y-2">
                          {rfq.product.map((prod, prodIndex) => (
                            <div key={prodIndex} className="flex items-center justify-between p-2 bg-white rounded border">
                              <div>
                                <p className="text-sm font-medium text-gray-900">
                                  {prod.id?.sku || 'Product Name N/A'}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {prod.id?.subtitle || 'No description'}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-medium text-gray-900">Qty: {prod.quantity}</p>
                                {prod.id?.saleingPrice && (
                                  <p className="text-xs text-gray-500">{formatCurrency(prod.id.saleingPrice)}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

  // Show loading state
  if (loading && !userData) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading users...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error && !userData) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Users</h3>
          <p className="text-gray-500 mb-4">{error}</p>
          <button
            onClick={fetchUserData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Users className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
                <p className="text-sm text-gray-500">
                  Monitor and manage all B2C and B2B customers
                </p>
              </div>
            </div>
           
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-3xl font-bold text-gray-900">{allUsers.length}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">B2C Users</p>
                <p className="text-3xl font-bold text-gray-900">{userData?.b2cUsers?.length || 0}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <User className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">B2B Users</p>
                <p className="text-3xl font-bold text-gray-900">{userData?.b2bUsers?.length || 0}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Building2 className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Users</p>
                <p className="text-3xl font-bold text-gray-900">
                  {allUsers.filter(user => user.user?.isActive).length}
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <CheckCircle className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
                {['all', 'b2c', 'b2b', 'active', 'inactive'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === tab
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
             
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map((user, index) => (
                  <tr key={user.user._id || index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          src={user.user.profile?.url || '/user.png'}
                          alt={`${user.user.fullname?.firstname || ''} ${user.user.fullname?.lastname || ''}`}
                          className="w-10 h-10 rounded-full object-cover"
                          onError={(e) => {
                            e.target.src = '/default-avatar.png';
                          }}
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 capitalize">
                            {user.user.fullname?.firstname || ''} {user.user.fullname?.lastname || ''}
                          </div>
                          <div className="text-sm text-gray-500">{user.user.email || 'N/A'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.type === 'B2B' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {user.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.user.phoneNo || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                      {user.user.address?.[0]?.addressinfo?.city || 'N/A'}, {user.user.address?.[0]?.addressinfo?.state || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.user.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {user.user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(user.user.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => setSelectedUser(user)}
                        className="text-blue-600 hover:text-blue-900 flex items-center space-x-1"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {filteredUsers.length === 0 && !loading && (
          <div className="text-center py-12">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No users found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}
      </div>

      {/* User Detail Modal */}
      {selectedUser && (
        <UserDetailModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </div>
  );
};

export default UserManagement;