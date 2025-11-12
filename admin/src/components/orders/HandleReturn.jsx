import { getOrderById, updateReturnStatus } from '@/services/orders';
import { Loader2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import { toast } from '../Tost/Tost';

function HandleReturn({ orderId, needsHandling }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState()
  const [isSubmitting , setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    action: '',
    pickupDate: '',
    refundAmount: '',
    refundMethod: 'UPI',
    refundTo: ''
  });


  const fetchOrder = async () => {
    setLoading(true);
    try {
      const response = await getOrderById(orderId);
      setOrder(response);
      setFormData({
      action: '',
      pickupDate: response.returns.pickupDate.split('T')[0],
      refundAmount: response.payableAmount,
      refundMethod: 'UPI',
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
      action: '',
      pickupDate: order.returns.pickupDate.split('T')[0],
      refundAmount: order.payableAmount,
      refundMethod: 'UPI',
      refundTo: ''
    });
  };

  const validateForm = () => {
    if (!formData.action) {
      alert('Please select an action');
      return false;
    }

    if ((formData.action === 'picked_up' || formData.action === 'approve') && !formData.pickupDate) {
      alert('Please select pickup date');
      return false;
    }

    if (formData.action === 'refunded' && (!formData.refundAmount || !formData.refundTo)) {
      alert('Please fill refund details');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true)

    try {
        const response = await updateReturnStatus(orderId , formData);
        toast.success(response.message)
        fetchOrder();
        
    } catch (error) {
        console.log("Error while changing return status::",error)
        toast.error(error.message)
    }finally{
        setIsSubmitting(false)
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

  // Default values for demo purposes
  const defaultOrder = {
    _id: 'ORD-001',
    orderStatus: 'Return Requested',
    customer_id: {
      fullname: { firstname: 'Demo', lastname: 'User' },
      email: 'demo@example.com',
      phoneNo: '1234567890'
    },
    returns: {
      reason: 'Product defective',
      status: 'requested'
    },
    items: [
      {
        productId: { sku: 'Demo Product - 100g Pack' },
        quantity: 1,
        pricePerUnit: 299,
        totalPrice: 299
      }
    ],
    totalAmount: 299,
    payableAmount: 299,
    createdAt: new Date().toISOString(),
    deliveredAt: new Date().toISOString()
  };

  const currentOrder = order || defaultOrder;
  const currentNeedsHandling = needsHandling !== undefined ? needsHandling : true;

  return (
    <div>
      {currentNeedsHandling && (
        <button
          onClick={() => setIsModalOpen(true)}
          disabled={loading}
          className="inline-flex cursor-pointer items-center px-2.5 py-1 text-xs font-medium rounded-full border transition-all hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Loading...
            </>
          ) : (
            'Handle Request'
          )}
        </button>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
                <div className='flex justify-between'>
                     <h3 className="text-lg font-semibold text-gray-900">
                        Handle {currentOrder.orderStatus}
                    </h3>
                    <button
                      type="button"
                      onClick={closeModal}
                      className="w-5 h-5 text-sm font-medium text-gray-700 cursor-pointer "
                    >
                      <X/>
                    </button>
                </div>
             
              <p className="text-sm text-gray-600 mt-1">
                Order ID: {currentOrder._id}
              </p>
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

                  {/* Return Details */}
                  {currentOrder.returns && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-3">Return Details</h4>
                      <div className="bg-red-50 border border-red-200 p-4 rounded-md space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Reason:</span>
                          <span className="text-sm font-medium text-red-800">{currentOrder.returns.reason}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Status:</span>
                          <span className="text-sm font-medium text-red-800 capitalize">{currentOrder.returns.status}</span>
                        </div>
                        {currentOrder.returns.pickupDate && (
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Pickup Date:</span>
                            <span className="text-sm font-medium text-red-800">{formatDate(currentOrder.returns.pickupDate)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Order Items */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Order Items</h4>
                    <div className="space-y-3 max-h-48 overflow-y-auto">
                      {currentOrder.items?.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{item.productId?.sku}</p>
                            <p className="text-xs text-gray-600">Quantity: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">{formatCurrency(item.totalPrice)}</p>
                            <p className="text-xs text-gray-600">{formatCurrency(item.pricePerUnit)} each</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Order Summary */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Order Summary</h4>
                    <div className="bg-blue-50 p-4 rounded-md space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Total Amount:</span>
                        <span className="text-sm font-medium text-gray-900">{formatCurrency(currentOrder.totalAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Payable Amount:</span>
                        <span className="text-sm font-bold text-blue-800">{formatCurrency(currentOrder.payableAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Payment Method:</span>
                        <span className="text-sm font-medium text-gray-900">{currentOrder.paymentInfo?.method || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Timeline */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Order Timeline</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Order Placed:</span>
                        <span className="font-medium text-gray-900">{formatDate(currentOrder.createdAt)}</span>
                      </div>
                      {currentOrder.deliveredAt && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Delivered:</span>
                          <span className="font-medium text-gray-900">{formatDate(currentOrder.deliveredAt)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - Action Form */}
              {
                formData.action && formData.action === 'reject' ? "" :
              
              <div className="w-80 px-6 py-4">
                <h4 className="text-sm font-medium text-gray-900 mb-4">Handle Return Request</h4>
                <div className="space-y-4">
                  {/* Action Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Action *
                    </label>
                    <select
                      name="action"
                      value={formData.action}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                        
                      <option value="">Select Action</option>
                      {
                        order.returns.status == 'requested' && <>
                        <option value="approve">Approve Return</option>
                        <option value="reject">Reject Return</option>
                        </>
                        
                      }
                      {
                        order.returns.status == 'approved' &&  <option value="picked_up">Mark as Picked Up</option>
                      }
                      {
                        order.returns.status == 'picked_up' &&  <option value="refunded">Process Refund</option>
                      }
                      
                     
                    </select>
                  </div>

                  {/* Pickup Date - Show for approve and picked_up actions */}
                  {(formData.action === 'approve' || formData.action === 'picked_up') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pickup Date *
                      </label>
                      <input
                        type="date"
                        name="pickupDate"
                        value={formData.pickupDate}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  )}

                  {/* Refund Details - Show only for refunded action */}
                  {formData.action === 'refunded' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Refund Amount *
                        </label>
                        <input
                          type="number"
                          name="refundAmount"
                          value={formData.refundAmount}
                          onChange={handleInputChange}
                          placeholder={`Max: ${formatCurrency(currentOrder.payableAmount)}`}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                          min="0"
                          max={currentOrder.payableAmount}
                          step="0.01"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Original amount: {formatCurrency(currentOrder.payableAmount)}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Refund Method *
                        </label>
                        <select
                          name="refundMethod"
                          value={formData.refundMethod}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        >
                          <option value="UPI">UPI</option>
                          <option value="Account">Bank Account</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Refund To *
                        </label>
                        <input
                          type="text"
                          name="refundTo"
                          value={formData.refundTo}
                          onChange={handleInputChange}
                          placeholder={formData.refundMethod === 'UPI' ? 'Enter UPI ID' : 'Enter Account Number'}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                      </div>
                    </>
                  )}

                  {/* Buttons */}
                  <div className="flex flex-col space-y-3 pt-4">
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 flex gap-2 items-center justify-center"
                    >
                        {isSubmitting ? <Loader2 className='w-4 h-4 animate-spin'/>  : ""}
                      Submit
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
              }
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HandleReturn;