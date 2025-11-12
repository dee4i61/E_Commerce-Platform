'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, Calendar, Mail, Phone, User, Clock, CheckCircle, XCircle, Reply, Eye, X, Package, FileQuestion } from 'lucide-react';
import { getAllQueries, respondToQuery } from '@/services/queries';
import { toast } from '../Tost/Tost';
import OrderDetailsPopup from '../orders/OrderDetailsPopup';

const QueryManagement = () => {
  // Sample data - replace with actual API call
  const [queries,setQueries] = useState({});

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [customerTypeFilter, setCustomerTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [resLoad, setResLoad] = useState(false);
  const [showOrderPopup, setShowOrderPopup] = useState(false);
  const [orderId, setOrderId] = useState(null);

  // NEW: custom date range state
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const fetchQueries = async () => {
    setLoading(true);
    try {
      const response = await getAllQueries(); 
      setQueries(response);
      console.log("Queries fetched:", response);
    } catch (error) {
      console.error('Error fetching queries:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(()=>{
    fetchQueries();
  },[])

  // Filter queries based on search and filters
  const filteredQueries = useMemo(() => {
    let filtered = queries.queries;

    // Guard for empty initial state
    if (!filtered || !Array.isArray(filtered)) return [];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(query =>
        (query.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (query.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (query.message || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(query =>
        statusFilter === 'resolved' ? query.isresolve : !query.isresolve
      );
    }

    // Customer type filter
    if (customerTypeFilter !== 'all') {
      filtered = filtered.filter(query => query.customer_type === customerTypeFilter);
    }

    // Date filter (including custom)
    if (dateFilter !== 'all') {
      const now = new Date();

      filtered = filtered.filter(query => {
        const createdDate = new Date(query.createdAt);

        switch (dateFilter) {
          case 'today': {
            return createdDate.toDateString() === now.toDateString();
          }
          case 'week': {
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return createdDate >= weekAgo;
          }
          case 'month': {
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return createdDate >= monthAgo;
          }
          case 'custom': {
            // If either date missing, do not exclude any items (or choose to exclude; here we keep them)
            if (!customStart && !customEnd) return true;

            // Build start at 00:00:00 and end at 23:59:59 for inclusive range
            const start = customStart ? new Date(customStart + 'T00:00:00') : null;
            const end = customEnd ? new Date(customEnd + 'T23:59:59') : null;

            if (start && end) return createdDate >= start && createdDate <= end;
            if (start && !end) return createdDate >= start;
            if (!start && end) return createdDate <= end;
            return true;
          }
          default:
            return true;
        }
      });
    }

    return filtered;
  }, [queries?.queries, searchTerm, statusFilter, customerTypeFilter, dateFilter, customStart, customEnd]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleReply = (query) => {
    setSelectedQuery(query);
    setReplyModalOpen(true);
  };

  const submitReply = async () => {
    // Here you would typically make an API call to submit the reply
    try {
        setResLoad(true);
        const res = await respondToQuery(selectedQuery._id, replyMessage);
        if (!res) {
            toast.error('Failed to submit reply. Please try again.');
            return;}
        toast.success('Reply submitted successfully!');
        setReplyModalOpen(false);
        setReplyMessage('');
        setSelectedQuery(null);
        fetchQueries();
    } catch (error) {
      console.error('Error submitting reply:', error);
      toast.error('Failed to submit reply. Please try again.');
      return;
    }finally {
      setResLoad(false);
    }
    
  };

  const openImageModal = (imageUrl) => {
    setSelectedImage(imageUrl);
    setImageModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 ">
      <div className="max-w-7xl mx-auto">
         {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
   <div className="flex items-center justify-between h-16">
     <div className="flex items-center space-x-4">
       <FileQuestion className="w-8 h-8 text-blue-600" />
       <div>
         <h1 className="text-2xl font-bold text-gray-900">Query Management</h1>
         <p className="text-sm text-gray-500">Manage and respond to customer queries efficiently</p>
       </div>
     </div>
     
   </div>
 </div>
      </div>
       
        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by name, email, or message..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Status Filter */}
            <div>
              <select
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            {/* Customer Type Filter */}
            <div>
              <select
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={customerTypeFilter}
                onChange={(e) => setCustomerTypeFilter(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="b2b">B2B</option>
                <option value="b2c">B2C</option>
              </select>
            </div>

            {/* Date Filter */}
            <div>
              <select
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                {/* NEW: custom option */}
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>

          {/* NEW: custom date inputs, show only when custom selected */}
          {dateFilter === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Start date</label>
                <input
                  type="date"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  max={customEnd || undefined}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">End date</label>
                <input
                  type="date"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  min={customStart || undefined}
                />
              </div>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Queries</p>
                <p className="text-2xl font-bold text-gray-900">{queries?.queries?.length}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Mail className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-orange-600">
                  {queries?.queries?.filter(q => !q.isresolve).length}
                </p>
              </div>
              <div className="p-2 bg-orange-100 rounded-lg">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Resolved</p>
                <p className="text-2xl font-bold text-green-600">
                  {queries?.queries?.filter(q => q.isresolve).length}
                </p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">B2B Queries</p>
                <p className="text-2xl font-bold text-purple-600">
                  {queries?.queries?.filter(q => q.customer_type === 'b2b').length}
                </p>
              </div>
              <div className="p-2 bg-purple-100 rounded-lg">
                <User className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

         {/* Loading State */}
            {loading && (
                <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Loading Queries...</p>
                </div>
            )}

        {/* Queries List */}
        {
            !loading &&  <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              Customer Queries ({filteredQueries?.length})
            </h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {filteredQueries?.map((query) => (
              <div key={query._id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  {/* Query Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-semibold text-gray-900 capitalize">{query.name}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        query.customer_type === 'b2b' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {query.customer_type.toUpperCase()}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        query.isresolve 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-orange-100 text-orange-800'
                      }`}>
                        {query.isresolve ? 'Resolved' : 'Pending'}
                      </span>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Mail className="w-4 h-4" />
                        <span>{query.email}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="w-4 h-4" />
                        <span>{query.phone_no}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(query.createdAt)}</span>
                      </div>
                    </div>
                    
                    <p className="text-gray-700 mb-4">{query.message}</p>
                    
                    {/* Images */}
                    {query.images && query.images.length > 0 && (
                      <div className="flex gap-2 mb-4">
                        {query.images.map((image) => (
                          <img
                            key={image._id}
                            src={image.url}
                            alt="Query attachment"
                            className="w-16 h-16 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => openImageModal(image.url)}
                          />
                        ))}
                      </div>
                    )}
                    
                    {/* Resolution Info */}
                    {query.isresolve && query.res_message && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3 mt-3">
                        <p className="text-sm font-medium text-green-800 mb-1">Resolution:</p>
                        <p className="text-sm text-green-700">{query.res_message}</p>
                        <p className="text-xs text-green-600 mt-1">
                          Resolved on {formatDate(query.resAt)}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  {/* Actions */}
                  {
                    query.isresolve ? null :
                    <div className="flex flex-col gap-2">
                    <button
                      onClick={() => handleReply(query)}
                      className="flex cursor-pointer items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Reply className="w-4 h-4" />
                      Reply
                    </button>
                    {
                      query.order &&
                      <button
                      onClick={() => setOrderId(query.order) }
                      className="flex cursor-pointer items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      View Order
                    </button>
                    }
                    
                  </div>
                  }
                  
                </div>
              </div>
            ))}
          </div>
          
          {filteredQueries?.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-gray-500">No queries found matching your filters.</p>
            </div>
          )}
        </div>
        }
       
      </div>

      {/* Reply Modal */}
      {replyModalOpen && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Reply to Query</h3>
              <p className="text-sm text-gray-600 mt-1">
                Replying to {selectedQuery?.name} ({selectedQuery?.email})
              </p>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Original Message:
                </label>
                <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-700">
                  {selectedQuery?.message}
                </div>
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Reply:
                </label>
                <textarea
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="6"
                  placeholder="Type your reply here..."
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                />
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex gap-3 justify-end">
              <button
                onClick={() => setReplyModalOpen(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={submitReply}
                disabled={!replyMessage.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                {resLoad?"Sending...":"Send Reply"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {imageModalOpen && (
        <div className="fixed inset-0 bg-black/75 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="relative max-w-4xl max-h-[90vh]">
            <button
              onClick={() => setImageModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-75 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={selectedImage}
              alt="Query attachment"
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      <OrderDetailsPopup
              orderId={orderId}
              isOpen={orderId !== null}
              onClose={() => setOrderId(null)}
            />
    </div>
  );
};

export default QueryManagement;
