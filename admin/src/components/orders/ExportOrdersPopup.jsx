'use client'

import React, { useState, useEffect } from 'react';
import { X, Download, Filter, Calendar, Search, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { getAllOrders } from '@/services/orders'; // Adjust path as needed

const ExportOrdersPopup = ({ isOpen, onClose }) => {
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    startDate: '',
    endDate: ''
  });
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [totalOrders, setTotalOrders] = useState(0);
  const [previewData, setPreviewData] = useState([]);

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Processing', label: 'Processing' },
    { value: 'Shipped', label: 'Shipped' },
    { value: 'Delivered', label: 'Delivered' },
    { value: 'Cancelled', label: 'Cancelled' }
  ];

  // Fetch orders based on filters
  const fetchOrders = async (exportAll = false) => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        page: 1,
        limit: exportAll ? 10000 : 5 // Show 5 for preview, all for export
      };

      const data = await getAllOrders(params);
      setOrders(data.orders || []);
      setTotalOrders(data.totalOrders || 0);
      
      if (!exportAll) {
        setPreviewData(data.orders?.slice(0, 3) || []); // Show first 3 for preview
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      alert('Failed to fetch orders. Please try again.');
    }
    setLoading(false);
  };

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Apply filters
  const applyFilters = () => {
    fetchOrders(false);
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      status: '',
      search: '',
      startDate: '',
      endDate: ''
    });
    setOrders([]);
    setPreviewData([]);
    setTotalOrders(0);
  };

  // Transform order data for Excel export
  const transformOrderData = (orders) => {
    return orders.map((order, index) => ({
      'S.No': index + 1,
      'Order ID': order._id,
      'Customer Name': `${order.customer_id?.fullname?.firstname || ''} ${order.customer_id?.fullname?.lastname || ''}`.trim(),
      'Customer Email': order.customer_id?.email || '',
      'Customer Phone': order.customer_id?.phoneNo || '',
      'Order Status': order.orderStatus,
      'Payment Method': order.paymentInfo?.method || '',
      'Payment Status': order.paymentInfo?.status || '',
      'Total Items': order.items?.length || 0,
      'Subtotal': order.totalAmount || 0,
      'Shipping Charge': order.shippingCharge || 0,
      'Discount Amount': order.discountAmount || 0,
      'Payable Amount': order.payableAmount || 0,
      'Order Date': new Date(order.createdAt).toLocaleDateString(),
      'Shipping Address': `${order.shippingAddress?.addressLine1 || ''}, ${order.shippingAddress?.city || ''}, ${order.shippingAddress?.state || ''} - ${order.shippingAddress?.pincode || ''}`,
      'Shipping City': order.shippingAddress?.city || '',
      'Shipping State': order.shippingAddress?.state || '',
      'Shipping Pincode': order.shippingAddress?.pincode || '',
      'Is Cancelled': order.isCancelled ? 'Yes' : 'No',
      'Is Gift': order.isGift ? 'Yes' : 'No',
      'Products': order.items?.map(item => item.productId?.sku || 'N/A').join(', ') || ''
    }));
  };

  // Export to Excel
  const exportToExcel = async () => {
    setExporting(true);
    try {
      // Fetch all orders for export
      await fetchOrders(true);
      
      // Get fresh data for export
      const params = { ...filters, page: 1, limit: 10000 };
      const data = await getAllOrders(params);
      const allOrders = data.orders || [];

      if (allOrders.length === 0) {
        alert('No orders found to export.');
        setExporting(false);
        return;
      }

      const transformedData = transformOrderData(allOrders);
      
      // Create workbook and worksheet
      const ws = XLSX.utils.json_to_sheet(transformedData);
      const wb = XLSX.utils.book_new();
      
      // Set column widths
      const colWidths = [
        { wch: 6 },   // S.No
        { wch: 20 },  // Order ID
        { wch: 25 },  // Customer Name
        { wch: 30 },  // Customer Email
        { wch: 15 },  // Customer Phone
        { wch: 12 },  // Order Status
        { wch: 15 },  // Payment Method
        { wch: 15 },  // Payment Status
        { wch: 12 },  // Total Items
        { wch: 12 },  // Subtotal
        { wch: 15 },  // Shipping Charge
        { wch: 15 },  // Discount Amount
        { wch: 15 },  // Payable Amount
        { wch: 15 },  // Order Date
        { wch: 40 },  // Shipping Address
        { wch: 15 },  // Shipping City
        { wch: 15 },  // Shipping State
        { wch: 12 },  // Shipping Pincode
        { wch: 12 },  // Is Cancelled
        { wch: 10 },  // Is Gift
        { wch: 50 }   // Products
      ];
      
      ws['!cols'] = colWidths;
      
      XLSX.utils.book_append_sheet(wb, ws, 'Orders');
      
      // Generate filename with current date
      const currentDate = new Date().toISOString().split('T')[0];
      const filename = `orders_export_${currentDate}.xlsx`;
      
      // Save file
      XLSX.writeFile(wb, filename);
      
      alert(`Successfully exported ${allOrders.length} orders to ${filename}`);
    } catch (error) {
      console.error('Error exporting orders:', error);
      alert('Failed to export orders. Please try again.');
    }
    setExporting(false);
  };

  // Load initial data when popup opens
  useEffect(() => {
    if (isOpen) {
      resetFilters();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <FileSpreadsheet className="h-6 w-6 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-900">Export Orders to Excel</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Filters Section */}
          <div className="mb-6">
            <div className="flex items-center space-x-2 mb-4">
              <Filter className="h-5 w-5 text-gray-600" />
              <h3 className="text-lg font-medium text-gray-900">Filter Options</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {statusOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Search Customer
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    placeholder="Name, email, or phone"
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  From Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => handleFilterChange('startDate', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* End Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  To Date
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => handleFilterChange('endDate', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap items-center justify-between mt-4 gap-3">
              <div className="flex space-x-3">
                <button
                  onClick={applyFilters}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Loading...' : 'Apply Filters'}
                </button>
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
                >
                  Reset
                </button>
              </div>
              
              {totalOrders > 0 && (
                <div className="text-sm text-gray-600">
                  Found <span className="font-semibold">{totalOrders}</span> orders
                </div>
              )}
            </div>
          </div>

          {/* Preview Section */}
          {previewData.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Preview (First 3 orders)</h3>
              <div className="bg-gray-50 rounded-lg p-4 overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-300">
                      <th className="text-left py-2 px-3 font-medium text-gray-700">Order ID</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-700">Customer</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-700">Status</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-700">Amount</th>
                      <th className="text-left py-2 px-3 font-medium text-gray-700">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((order) => (
                      <tr key={order._id} className="border-b border-gray-200">
                        <td className="py-2 px-3 text-gray-900 font-mono text-xs">
                          {order._id.slice(-8)}...
                        </td>
                        <td className="py-2 px-3 text-gray-900">
                          {order.customer_id?.fullname?.firstname} {order.customer_id?.fullname?.lastname}
                        </td>
                        <td className="py-2 px-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            order.orderStatus === 'Delivered' ? 'bg-green-100 text-green-800' :
                            order.orderStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            order.orderStatus === 'Cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {order.orderStatus}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-gray-900 font-medium">
                          ₹{order.payableAmount}
                        </td>
                        <td className="py-2 px-3 text-gray-600">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Export Info */}
          {totalOrders > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h4 className="font-medium text-blue-900 mb-2">Export Information</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Total orders to export: <strong>{totalOrders}</strong></li>
                <li>• Export format: Excel (.xlsx)</li>
                <li>• Includes: Order details, customer info, payment info, shipping details</li>
                <li>• File will be downloaded to your default download folder</li>
              </ul>
            </div>
          )}

          {/* No Data Message */}
          {!loading && totalOrders === 0 && (filters.status || filters.search || filters.startDate || filters.endDate) && (
            <div className="text-center py-8">
              <div className="text-gray-500 text-lg mb-2">No orders found</div>
              <div className="text-gray-400 text-sm">Try adjusting your filters or search criteria</div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-600">
            {totalOrders > 0 && `Ready to export ${totalOrders} orders`}
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={exportToExcel}
              disabled={totalOrders === 0 || exporting}
              className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>{exporting ? 'Exporting...' : 'Export to Excel'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportOrdersPopup;
