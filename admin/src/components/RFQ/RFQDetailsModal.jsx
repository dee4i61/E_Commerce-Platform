import React from 'react';
import { X, FileText, Calendar, Package, User, Building2, Mail, Phone } from 'lucide-react';

const RFQDetailsModal = ({ isOpen, onClose, rfq }) => {
  if (!isOpen || !rfq) return null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const calculateProductTotal = (product) => {
    const subtotal = product.quantity * product.ppu;
    const discountAmount = (subtotal * product.discount) / 100;
    return subtotal - discountAmount;
  };

  const calculateGrandTotal = () => {
    return rfq.quotation?.products?.reduce((total, product) => {
      return total + calculateProductTotal(product);
    }, 0) || 0;
  };

  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">RFQ Details</h2>
            <p className="text-sm text-gray-600 mt-1">Request ID: {rfq.req_id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status and Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm font-medium text-blue-700">Status</span>
              </div>
              <p className="text-lg font-semibold text-blue-900 mt-1 capitalize">
                {rfq.status}
              </p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-700">Quotation</span>
              </div>
              <p className="text-lg font-semibold text-green-900 mt-1">
                {rfq.quotationSent ? 'Sent' : 'Pending'}
              </p>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-700">Created</span>
              </div>
              <p className="text-lg font-semibold text-purple-900 mt-1">
                {formatDate(rfq.createdAt)}
              </p>
            </div>
          </div>

          {/* Customer Information */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Customer Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Name</label>
                <p className="text-gray-900 mt-1">{rfq.customer.name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center">
                  <Building2 className="w-4 h-4 mr-1" />
                  Company
                </label>
                <p className="text-gray-900 mt-1">{rfq.customer.companyname || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center">
                  <Mail className="w-4 h-4 mr-1" />
                  Email
                </label>
                <p className="text-gray-900 mt-1">{rfq.customer.email || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center">
                  <Phone className="w-4 h-4 mr-1" />
                  Phone
                </label>
                <p className="text-gray-900 mt-1">{rfq.customer.phoneNo || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Original RFQ Products */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Package className="w-5 h-5 mr-2" />
              Requested Products
            </h3>
            <div className="space-y-3">
              {rfq.products.map((product, index) => (
                <div key={index} className="bg-white p-4 rounded border">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">{product.sku}</h4>
                      <p className="text-sm text-gray-600">Product ID: {product.product_id}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        Quantity: {product.quantity}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quotation Details */}
          {rfq.quotation && (
            <div className="bg-blue-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Quotation Details
              </h3>
              
              <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Status</label>
                  <p className="text-gray-900 mt-1 capitalize">{rfq.quotation.status}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Expected Shipping Date</label>
                  <p className="text-gray-900 mt-1">
                    {formatDate(rfq.quotation.expected_shipping_date)}
                  </p>
                </div>
              </div>

              {/* Document Link */}
              {rfq.quotation.document && (
                <div className="mb-6">
                  <label className="text-sm font-medium text-gray-700">Document</label>
                  <a
                    href={rfq.quotation.document}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-1 text-blue-600 hover:text-blue-800 underline"
                  >
                    View Quotation Document
                  </a>
                </div>
              )}

              {/* Quoted Products */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Quoted Products</h4>
                <div className="bg-white rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Product
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Quantity
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Price per Unit
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Discount
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {rfq.quotation.products.map((product, index) => (
                          <tr key={index}>
                            <td className="px-4 py-4">
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {product.sku}
                                </div>
                                <div className="text-sm text-gray-500">
                                  ID: {product.product_id}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-sm text-gray-900">
                              {product.quantity}
                            </td>
                            <td className="px-4 py-4 text-sm text-gray-900">
                              {formatCurrency(product.ppu)}
                            </td>
                            <td className="px-4 py-4 text-sm text-gray-900">
                              {product.discount}%
                            </td>
                            <td className="px-4 py-4 text-sm font-medium text-gray-900">
                              {formatCurrency(calculateProductTotal(product))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                
                {/* Grand Total */}
                <div className="bg-gray-900 text-white p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Grand Total:</span>
                    <span className="text-xl font-bold">
                      {formatCurrency(calculateGrandTotal())}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default RFQDetailsModal;