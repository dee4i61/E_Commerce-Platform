"use client";

import React, { useState, useEffect, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import Invoice from "./Invoice";

import {
  ChevronLeft,
  ChevronRight,
  Package,
  Calendar,
  User,
  CreditCard,
  MapPin,
  Tag,
  Edit,
  Mail,
  RefreshCw,
  ShoppingBag,
  Eye,
  Search,
  Filter,
  X,
  ChevronDown,
  Download,
  Loader2,
  ChartArea,
  Table,
} from "lucide-react";
import {
  downloadLable,
  getAllOrders,
  updateOrderStatus,
} from "@/services/orders";
import OrderStatusDropdown from "./EditOrderModal";
import { toast } from "../Tost/Tost";
import OrderDetailsPopup from "./OrderDetailsPopup";
import Label from "./label";
import ExportOrdersPopup from "./ExportOrdersPopup";

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState("");
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [shouldGeneratePDF, setShouldGeneratePDF] = useState(false);

  // Pagination and Search states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [lableDetails, setLableDetails] = useState({});

  const [shouldGenerateInvoicePDF, setShouldGenerateInvoicePDF] =
    useState(false);
  const [invoiceDetails, setInvoiceDetails] = useState({});
  const [invoiceDownloadLoading, setInvoiceDownloadLoading] = useState(false);
  const [showExportPopup, setShowExportPopup] = useState(false);
  const invoiceRef = useRef();

  const labelRef = useRef();
  // Status options
  const statusOptions = [
    "All",
    "Pending",
    "Packed",
    "Shipped",
    "OutForDelivery",
    "Delivered",
    "Cancelled",
    "Return Requested",
    "Exchange Requested",
    "Returned",
    "Exchange",
  ];

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setCurrentPage(1); // Reset to first page when searching
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchOrders = async (loadingState = false) => {
    try {
      loadingState ? setLoading(true) : setLoading(false);

      // Build query parameters
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        ...(searchQuery && { search: searchQuery }),
        ...(selectedFilter !== "All" && { status: selectedFilter }),
        ...(dateRange.startDate && { startDate: dateRange.startDate }),
        ...(dateRange.endDate && { endDate: dateRange.endDate }),
      };

      const response = await getAllOrders(params);
      console.log("Fetched orders:", response);

      // Update state with response data
      setOrders(response.orders || []);
      setTotalPages(response.totalPages || 1);
      setTotalOrders(response.totalOrders || 0);
      setCurrentPage(response.currentPage || 1);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(true);
  }, [currentPage, itemsPerPage, searchQuery, selectedFilter, dateRange]);

  const downloadInvoice = async (order) => {
    setInvoiceDownloadLoading(order._id);
    try {
      setInvoiceDetails(order);
      setShouldGenerateInvoicePDF(true);
    } catch (error) {
      toast.error("Failed to generate invoice");
      console.log("error while generating invoice::", error);
    } finally {
      setInvoiceDownloadLoading(false);
    }
  };

  const onUpdateOrder = async (orderId, updateData) => {
    try {
      const response = await updateOrderStatus(orderId, updateData);

      toast.success(response?.message || "Order status updated successfully");
      fetchOrders();
    } catch (error) {
      console.error("Error updating order status:", error);
      toast.error(error?.message || "Error updating order status");
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Delivered: "bg-green-100 text-green-800",
      Processing: "bg-blue-100 text-blue-800",
      Cancelled: "bg-red-100 text-red-800",
      Pending: "bg-yellow-100 text-yellow-800",
      Packed: "bg-orange-100 text-orange-800",
      Shipped: "bg-purple-100 text-purple-800",
      OutForDelivery: "bg-indigo-100 text-indigo-800",
      "Return Requested": "bg-pink-100 text-pink-800",
      "Exchange Requested": "bg-cyan-100 text-cyan-800",
      Returned: "bg-gray-100 text-gray-800",
      Exchange: "bg-teal-100 text-teal-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getPaymentStatusColor = (status) => {
    const colors = {
      success: "bg-green-100 text-green-800",
      pending: "bg-yellow-100 text-yellow-800",
      failed: "bg-red-100 text-red-800",
      refund: "bg-orange-100 text-orange-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toFixed(2)}`;
  };

  const handleFilterChange = (filter) => {
    setSelectedFilter(filter);
    setCurrentPage(1); // Reset to first page when filtering
    setShowStatusDropdown(false); // Close dropdown after selection
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(parseInt(e.target.value));
    setCurrentPage(1);
  };

  const toggleOrderExpansion = (orderId) => {
    setSelectedOrder(orderId);
    setShowPopup(!showPopup);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearchQuery("");
    setSelectedFilter("All");
    setDateRange({ startDate: "", endDate: "" });
    setCurrentPage(1);
  };

  const handleDateRangeChange = (field, value) => {
    setDateRange((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const downloadLabel = async (orderId) => {
    setDownloadLoading(orderId);
    try {
      const response = await downloadLable(orderId);
      if (!response.success) {
        toast.error(response.message);
        return;
      }

      console.log("response::", response);

      setLableDetails(response.data); // Set label data
      setShouldGeneratePDF(true); // Trigger PDF generation on next render
    } catch (error) {
      toast.error(error.message);
      console.log("error while downloading label::", error);
    } finally {
      setDownloadLoading(false);
    }
  };

  useEffect(() => {
    const generatePDF = async () => {
      if (!shouldGeneratePDF) return;

      const element = labelRef.current;
      if (!element) return;

      const canvas = await html2canvas(element);
      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF();
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`label-${lableDetails?.orderId || "download"}.pdf`);

      setShouldGeneratePDF(false); // Reset trigger
    };

    generatePDF();
  }, [shouldGeneratePDF, lableDetails]);

  useEffect(() => {
    const generateInvoicePDF = async () => {
      if (!shouldGenerateInvoicePDF) return;

      const element = invoiceRef.current;
      if (!element) return;

      try {
        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: "#ffffff",
        });
        const imgData = canvas.toDataURL("image/png");

        const pdf = new jsPDF("p", "mm", "a4");
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        // If content is longer than one page, adjust accordingly
        if (pdfHeight > pdf.internal.pageSize.getHeight()) {
          const pageHeight = pdf.internal.pageSize.getHeight();
          pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pageHeight);

          let remainingHeight = pdfHeight - pageHeight;
          let yPosition = -pageHeight;

          while (remainingHeight > 0) {
            pdf.addPage();
            pdf.addImage(imgData, "PNG", 0, yPosition, pdfWidth, pdfHeight);
            remainingHeight -= pageHeight;
            yPosition -= pageHeight;
          }
        } else {
          pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        }

        pdf.save(`invoice-${invoiceDetails?._id?.slice(-8) || "download"}.pdf`);

        setShouldGenerateInvoicePDF(false);
      } catch (error) {
        console.error("Error generating PDF:", error);
        toast.error("Failed to generate PDF");
        setShouldGenerateInvoicePDF(false);
      }
    };

    generateInvoicePDF();
  }, [shouldGenerateInvoicePDF, invoiceDetails]);

  // Status Dropdown Component
  const StatusDropdown = () => (
    <div className="relative">
      <button
        onClick={() => setShowStatusDropdown(!showStatusDropdown)}
        className="flex items-center justify-between w-48 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <span className="flex items-center">
          <Tag className="w-4 h-4 mr-2" />
          {selectedFilter}
        </span>
        <ChevronDown
          className={`w-4 h-4 transition-transform ${
            showStatusDropdown ? "rotate-180" : ""
          }`}
        />
      </button>

      {showStatusDropdown && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {statusOptions.map((status) => (
            <button
              key={status}
              onClick={() => handleFilterChange(status)}
              className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-50 transition-colors ${
                selectedFilter === status
                  ? "bg-blue-50 text-blue-700 font-medium"
                  : "text-gray-700"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  // Pagination component
  const Pagination = () => {
    const getPageNumbers = () => {
      const pages = [];
      const maxVisiblePages = 5;

      if (totalPages <= maxVisiblePages) {
        for (let i = 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        const startPage = Math.max(1, currentPage - 2);
        const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        for (let i = startPage; i <= endPage; i++) {
          pages.push(i);
        }
      }

      return pages;
    };

    return (
      <div className="flex items-center justify-between px-6 py-3 bg-white border-t rounded-b-xl">
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <span>Show</span>
          <select
            value={itemsPerPage}
            onChange={handleItemsPerPageChange}
            className="border border-gray-300 rounded px-2 py-1 text-sm"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span>of {totalOrders} orders</span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 rounded border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {getPageNumbers().map((page) => (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`px-3 py-1 rounded ${
                currentPage === page
                  ? "bg-blue-600 text-white"
                  : "border border-gray-300 hover:bg-gray-50"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2 rounded border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div ref={labelRef} style={{ position: "absolute", top: "-10000px" }}>
        <Label data={lableDetails} />
      </div>
      {/* Add this new div for invoice */}
      <div ref={invoiceRef} style={{ position: "absolute", top: "-10000px" }}>
        <Invoice data={invoiceDetails} />
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-4">
                <ShoppingBag className="w-8 h-8 text-blue-600" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
                  <p className="text-sm text-gray-500">
                    Manage and track all customer orders
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
              <button
                onClick={() => fetchOrders(true)}
                className="flex cursor-pointer items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>
              <button
                onClick={() => setShowExportPopup(true)}
                className="px-4 py-2 flex items-center space-x-2 gap-2 bg-green-600 cursor-pointer text-white rounded-md hover:bg-green-700"
              >
                <Table className="w-4 h-4" />
                Export Orders
              </button>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border mb-6 mt-6">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              {/* Search Bar */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by order ID, customer email..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Filter Actions */}
              <div className="flex items-center space-x-4">
                {/* Status Dropdown */}
                <StatusDropdown />

                <button
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Filter className="w-4 h-4" />
                  <span>Advanced Filters</span>
                </button>

                {(searchQuery ||
                  selectedFilter !== "All" ||
                  dateRange.startDate ||
                  dateRange.endDate) && (
                  <button
                    onClick={clearFilters}
                    className="flex items-center space-x-2 px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span>Clear Filters</span>
                  </button>
                )}
              </div>
            </div>

            {/* Advanced Filters */}
            {showAdvancedFilters && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={dateRange.startDate}
                      onChange={(e) =>
                        handleDateRangeChange("startDate", e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={dateRange.endDate}
                      onChange={(e) =>
                        handleDateRangeChange("endDate", e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Table Header */}
          <div className="px-6 py-3 bg-gray-50 border-b">
            <div className="grid grid-cols-12 gap-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
              <div className="col-span-1">Order</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-2">Customer</div>
              <div className="col-span-1">Payment</div>
              <div className="col-span-1">Total</div>
              <div className="col-span-1">Items</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2">Actions</div>
            </div>
          </div>

          {/* Orders List */}
          {!loading && (
            <div className="divide-y divide-gray-200">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <div className="px-6 py-4">
                    <div className="grid grid-cols-12 gap-4 items-center">
                      {/* Order ID */}
                      <div className="col-span-1">
                        <span className="text-sm text-gray-900">
                          #{order._id.slice(-6)}
                        </span>
                      </div>

                      {/* Date */}
                      <div className="col-span-2">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                      </div>

                      {/* Customer */}
                      <div className="col-span-2">
                        <div className="flex items-center">
                          <User className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900">
                            {order.customer_id?.email || "Guest User"}
                          </span>
                        </div>
                      </div>

                      {/* Payment Status */}
                      <div className="col-span-1">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(
                            order.paymentInfo.status
                          )}`}
                        >
                          {order.paymentInfo.status}
                        </span>
                      </div>

                      {/* Total */}
                      <div className="col-span-1">
                        <span className="text-sm font-semibold text-gray-900">
                          {formatCurrency(order.payableAmount)}
                        </span>
                      </div>

                      {/* Items */}
                      <div className="col-span-1">
                        <span className="text-sm text-gray-600">
                          {order.items.length} item
                          {order.items.length > 1 ? "s" : ""}
                        </span>
                      </div>

                      {/* Order Status */}
                      <div className="col-span-2">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus=== 'reject' ? "Return Rejected" : order.orderStatus}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="col-span-2 flex justify-between items-center text-blue-700">
                        <div className="flex items-center space-x-2">
                          <OrderStatusDropdown
                            order={order}
                            onUpdateOrder={onUpdateOrder}
                          />

                          {/* Existing Download label button */}
                          {order.orderStatus == "Shipped" && (
                            <button
                              onClick={() => downloadLabel(order._id)}
                              className="flex items-center cursor-pointer space-x-1 px-3 py-1 bg-green-100 text-green-700 hover:bg-green-200 rounded transition-colors text-sm"
                              title="Download Lable"
                            >
                              {downloadLoading == order._id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Download className="h-4 w-4 " />
                              )}
                            </button>
                          )}
                        </div>

                        <button
                          onClick={() => toggleOrderExpansion(order._id)}
                          className="p-1 hover:bg-blue-50 rounded transition-colors"
                        >
                          <Eye className="h-5 w-5 cursor-pointer" />
                        </button>
                        {/* New Invoice Download Button */}
                        <button
                          onClick={() => downloadInvoice(order)}
                          disabled={invoiceDownloadLoading === order._id}
                          className="flex items-center cursor-pointer space-x-1 px-3 py-1 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded transition-colors text-sm"
                          title="Download Invoice"
                        >
                          {invoiceDownloadLoading === order._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Download className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center h-64">
              <RefreshCw className="animate-spin h-8 w-8 text-blue-600" />
              <span className="ml-2 text-gray-600">Loading orders...</span>
            </div>
          )}

          {orders.length === 0 && !loading && (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                No orders found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                No orders match the selected criteria.
              </p>
            </div>
          )}

          {/* Pagination */}
          {orders.length > 0 && <Pagination />}
        </div>
      </div>

      <OrderDetailsPopup
        orderId={selectedOrder}
        isOpen={showPopup}
        onClose={() => setShowPopup(false)}
      />

       <ExportOrdersPopup
        isOpen={showExportPopup}
        onClose={() => setShowExportPopup(false)}
      />
    </div>
  );
};

export default OrderManagement;
