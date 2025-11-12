import { getOrderById, initiateRefund, completeRefund } from '@/services/orders';
import { Loader2, X, CreditCard, Building2, CheckCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import { toast } from '../Tost/Tost';

function HandleRefund({ orderId, needsHandling }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState()
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState('initiate'); // 'initiate' or 'complete'
  const [formData, setFormData] = useState({
    method: '',
    refundTo: ''
  });

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const response = await getOrderById(orderId);
      setOrder(response);
      
      // Determine current step based on refund status
      if (response.refundDetails?.refundStatus === 'Pending' && response.refundDetails?.amount && response.refundDetails?.method && response.refundDetails?.refundTo) {
        setCurrentStep('complete');
      } else {
        setCurrentStep('initiate');
      }
      
      // Reset form
      setFormData({
        method: '',
        refundTo: ''
      });
      
    } catch (error) {
      console.log("error while fetching order by ID::", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      method: '',
      refundTo: ''
    });
  };

  const validateInitiateForm = () => {
    if (!formData.method) {
      alert('Please select a refund method');
      return false;
    }

    if (!formData.refundTo || formData.refundTo.trim().length < 4) {
      alert('Please enter valid refund details (minimum 4 characters)');
      return false;
    }

    return true;
  };

  const handleInitiateRefund = async () => {
    if (!validateInitiateForm()) return;
    setIsSubmitting(true);

    try {
      const response = await initiateRefund(orderId, formData);
      toast.success(response.message || 'Refund initiated successfully');
      fetchOrder();
    } catch (error) {
      console.log("Error while initiating refund::", error);
      toast.error(error.message || 'Failed to initiate refund');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteRefund = async () => {
    setIsSubmitting(true);

    try {
      const response = await completeRefund(orderId);
      toast.success(response.message || 'Refund completed successfully');
      fetchOrder();
      setIsModalOpen(false)
    } catch (error) {
      console.log("Error while completing refund::", error);
      toast.error(error.message || 'Failed to complete refund');
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  

  const currentOrder = order || {} ;
  const currentNeedsHandling = needsHandling !== undefined ? needsHandling : true;
  
  // Check if refund can be handled
  const canHandleRefund = currentOrder.isCancelled && !currentOrder.isRefunded;
  const isRefundPending = currentOrder.refundDetails?.refundStatus === 'Pending' && currentOrder.refundDetails?.amount && currentOrder.refundDetails?.method && currentOrder.refundDetails?.refundTo ;
  const isRefundCompleted = currentOrder.isRefunded;

  const getRefundStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'text-yellow-800 bg-yellow-50 border-yellow-200';
      case 'Refunded': return 'text-green-800 bg-green-50 border-green-200';
      default: return 'text-gray-800 bg-gray-50 border-gray-200';
    }
  };

  const getMethodIcon = (method) => {
    switch (method) {
      case 'Account': return <Building2 className="w-4 h-4" />;
      case 'UPI': return <CreditCard className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <div>
      {currentNeedsHandling && canHandleRefund && (
        <button
          onClick={() => setIsModalOpen(true)}
          disabled={loading}
          className={`inline-flex cursor-pointer items-center px-2.5 py-1 text-xs font-medium rounded-full border transition-all hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 ${
            isRefundPending 
              ? 'bg-yellow-50 text-yellow-700 border-yellow-200 focus:ring-yellow-500' 
              : 'bg-blue-50 text-blue-700 border-blue-200 focus:ring-blue-500'
          }`}
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
              Loading...
            </>
          ) : (
            <>
              {isRefundPending ? 'Complete Refund' : 'Handle Refund'}
            </>
          )}
        </button>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className='flex justify-between items-center'>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {currentStep === 'initiate' ? 'Initiate Refund' : 'Complete Refund'}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Order ID: {currentOrder._id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-5 h-5 text-sm font-medium text-gray-700 cursor-pointer"
                >
                  <X />
                </button>
              </div>
            </div>

            <div className="flex">
              {/* Left Side - Order Details */}
              <div className="flex-1 px-6 py-4 border-r border-gray-200">
                <div className="space-y-6">
                  {/* Customer Information */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Customer Information</h4>
                    <div className="bg-gray-50 p-4 rounded-md space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Name:</span>
                        <span className="text-sm font-medium text-gray-900">
                          {currentOrder.customer_id?.fullname?.firstname} {currentOrder.customer_id?.fullname?.lastname}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Email:</span>
                        <span className="text-sm font-medium text-gray-900">{currentOrder.customer_id?.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Phone:</span>
                        <span className="text-sm font-medium text-gray-900">{currentOrder.customer_id?.phoneNo}</span>
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Order Items</h4>
                    <div className="space-y-3">
                      {currentOrder.items?.map((item) => (
                        <div key={item._id} className="bg-red-50 border border-red-200 p-3 rounded-md">
                          <div className="flex items-center space-x-3">
                            {item.productId?.image?.[0]?.url && (
                              <img 
                                src={item.productId.image[0].url} 
                                alt={item.productId.sku}
                                className="w-10 h-10 object-cover rounded-md"
                              />
                            )}
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{item.productId?.sku}</p>
                              <p className="text-xs text-gray-600">{item.productId?.subtitle}</p>
                              <div className="flex justify-between mt-1">
                                <span className="text-xs text-gray-600">Qty: {item.quantity}</span>
                                <span className="text-xs font-medium text-red-800">{formatCurrency(item.totalPrice)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Payment & Refund Information */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Payment & Refund Details</h4>
                    <div className="bg-blue-50 p-4 rounded-md space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Total Amount:</span>
                        <span className="text-sm font-medium text-gray-900">{formatCurrency(currentOrder.totalAmount)}</span>
                      </div>
                      {currentOrder.discountAmount > 0 && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Discount:</span>
                          <span className="text-sm font-medium text-green-600">-{formatCurrency(currentOrder.discountAmount)}</span>
                        </div>
                      )}
                      {currentOrder.shippingCharge > 0 && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Shipping:</span>
                          <span className="text-sm font-medium text-gray-900">{formatCurrency(currentOrder.shippingCharge)}</span>
                        </div>
                      )}
                      <div className="flex justify-between border-t pt-2">
                        <span className="text-sm text-gray-600">Refund Amount:</span>
                        <span className="text-sm font-bold text-blue-800">{formatCurrency(currentOrder.payableAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Payment Method:</span>
                        <span className="text-sm font-medium text-gray-900">{currentOrder.paymentInfo?.method || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Current Refund Status */}
                  {currentOrder.refundDetails && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-3">Current Refund Status</h4>
                      <div className={`p-4 rounded-md border ${getRefundStatusColor(currentOrder.refundDetails.refundStatus)}`}>
                        <div className="flex items-center space-x-2 mb-2">
                          {currentOrder.refundDetails.refundStatus === 'Refunded' && <CheckCircle className="w-4 h-4" />}
                          <span className="text-sm font-medium capitalize">
                            {currentOrder.refundDetails.refundStatus}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>Method:</span>
                            <div className="flex items-center space-x-1">
                              {getMethodIcon(currentOrder.refundDetails.method)}
                              <span>{currentOrder.refundDetails.method}</span>
                            </div>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Refund To:</span>
                            <span className="font-mono text-xs">{currentOrder.refundDetails.refundTo}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Amount:</span>
                            <span className="font-medium">{formatCurrency(currentOrder.refundDetails.amount)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Date:</span>
                            <span>{formatDate(currentOrder.refundDetails.date)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Order Timeline */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Order Timeline</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Order Placed:</span>
                        <span className="font-medium text-gray-900">{formatDate(currentOrder.createdAt)}</span>
                      </div>
                      {currentOrder.isCancelled && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Cancelled:</span>
                          <span className="font-medium text-red-600">{formatDate(currentOrder.updatedAt)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - Action Form */}
              <div className="w-80 px-6 py-4">
                {currentStep === 'initiate' ? (
                  // Initiate Refund Form
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-4">Initiate Refund Process</h4>
                    <div className="space-y-4">
                      {/* Refund Method Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Refund Method *
                        </label>
                        <select
                          name="method"
                          value={formData.method}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        >
                          <option value="">Select Method</option>
                          <option value="Account">Bank Account</option>
                          <option value="UPI">UPI</option>
                        </select>
                      </div>

                      {/* Refund Details */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {formData.method === 'Account' ? 'Account Number' : 
                           formData.method === 'UPI' ? 'UPI ID' : 'Refund Details'} *
                        </label>
                        <input
                          type="text"
                          name="refundTo"
                          value={formData.refundTo}
                          onChange={handleInputChange}
                          placeholder={
                            formData.method === 'Account' ? 'Enter account number' :
                            formData.method === 'UPI' ? 'Enter UPI ID' :
                            'Enter refund details'
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                      </div>

                      {/* Refund Summary */}
                      <div className="bg-blue-50 p-3 rounded-md">
                        <div className="text-sm">
                          <div className="flex justify-between mb-1">
                            <span className="text-gray-600">Refund Amount:</span>
                            <span className="font-bold text-blue-800">{formatCurrency(currentOrder.payableAmount)}</span>
                          </div>
                          <div className="text-xs text-gray-600">
                            This amount will be refunded to the selected method
                          </div>
                        </div>
                      </div>

                      {/* Buttons */}
                      <div className="flex flex-col space-y-3 pt-4">
                        <button
                          type="button"
                          onClick={handleInitiateRefund}
                          disabled={isSubmitting}
                          className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 flex gap-2 items-center justify-center disabled:opacity-50"
                        >
                          {isSubmitting ? <Loader2 className='w-4 h-4 animate-spin' /> : ""}
                          Initiate Refund
                        </button>
                        <button
                          type="button"
                          onClick={closeModal}
                          className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Complete Refund Form
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-4">Complete Refund Process</h4>
                    <div className="space-y-4">
                      {/* Current Refund Info */}
                      <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-md">
                        <div className="text-sm space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Status:</span>
                            <span className="font-medium text-yellow-800">Pending</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Method:</span>
                            <div className="flex items-center space-x-1">
                              {getMethodIcon(currentOrder.refundDetails?.method)}
                              <span className="font-medium text-yellow-800">{currentOrder.refundDetails?.method}</span>
                            </div>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Refund To:</span>
                            <span className="font-mono text-xs text-yellow-800">{currentOrder.refundDetails?.refundTo}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Amount:</span>
                            <span className="font-bold text-yellow-800">{formatCurrency(currentOrder.refundDetails?.amount)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Instructions */}
                      <div className="bg-gray-50 p-3 rounded-md">
                        <div className="text-sm text-gray-700">
                          <p className="font-medium mb-1">Instructions:</p>
                          <p className="text-xs">
                            Please verify that the refund has been processed through your payment gateway 
                            before clicking "Complete Refund". This action will mark the order as fully refunded.
                          </p>
                        </div>
                      </div>

                      {/* Buttons */}
                      <div className="flex flex-col space-y-3 pt-4">
                        <button
                          type="button"
                          onClick={handleCompleteRefund}
                          disabled={isSubmitting}
                          className="w-full px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-1 flex gap-2 items-center justify-center disabled:opacity-50"
                        >
                          {isSubmitting ? <Loader2 className='w-4 h-4 animate-spin' /> : <CheckCircle className='w-4 h-4' />}
                          Complete Refund
                        </button>
                        <button
                          type="button"
                          onClick={closeModal}
                          className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HandleRefund;