import { getOrderById, updateExchangeStatus } from '@/services/orders';
import { Loader2, X } from 'lucide-react';
import React, { useEffect, useState } from 'react'
import { toast } from '../Tost/Tost';

function HandleExchange({ orderId, needsHandling }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState()
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [formData, setFormData] = useState({
    action: '',
    pickupdate: ''
  });

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const response = await getOrderById(orderId);
      setOrder(response);
      
      // Set first exchange item as default if available
      if (response.exchanges?.length > 0) {
        setSelectedItemId(response.exchanges[0].itemId._id);
      }
      
      setFormData({
        action: '',
        pickupdate: ''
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
    
    if (name === 'selectedItemId') {
      setSelectedItemId(value);
      // Reset form when item changes
      setFormData({
        action: '',
        pickupdate: ''
      });
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      action: '',
      pickupdate: ''
    });
  };

  const validateForm = () => {
    if (!selectedItemId) {
      alert('Please select an exchange item');
      return false;
    }

    if (!formData.action) {
      alert('Please select an action');
      return false;
    }

    if (formData.action === 'approved' && !formData.pickupdate) {
      alert('Please select pickup date');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true)

    try {
      const response = await updateExchangeStatus(orderId, selectedItemId, formData);
      toast.success(response.message)
      fetchOrder();
    } catch (error) {
      console.log("Error while changing exchange status::", error)
      toast.error(error.message)
    } finally {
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
    orderStatus: 'Exchange Requested',
    customer_id: {
      fullname: { firstname: 'Demo', lastname: 'User' },
      email: 'demo@example.com',
      phoneNo: '1234567890'
    },
    exchanges: [
      {
        itemId: {
          _id: 'item-001',
          sku: 'Demo Product - 100g Pack',
          image: [{ url: '' }]
        },
        reason: 'Size issue',
        status: 'requested'
      }
    ],
    totalAmount: 299,
    payableAmount: 299,
    createdAt: new Date().toISOString(),
    deliveredAt: new Date().toISOString()
  };

  const currentOrder = order || defaultOrder;
  const currentNeedsHandling = needsHandling !== undefined ? needsHandling : true;
  
  // Find the selected exchange item
  const currentExchange = currentOrder.exchanges?.find(e => e.itemId._id === selectedItemId);

  
  // Check if there are any exchanges that need handling
  const hasExchangesToHandle = currentOrder.exchanges?.some(e => e.status !== 'delivered');

  const getStatusDisplayText = (status) => {
    const statusMap = {
      'requested': 'Requested',
      'approved': 'Approved',
      'picked_up': 'Picked Up',
      'shipped': 'Shipped',
      'outForDelivery': 'Out for Delivery',
      'delivered': 'delivered'
    };
    return statusMap[status] || status;
  };

  const getNextActions = (currentStatus) => {
    const actionMap = {
      'requested': [{ value: 'approved', label: 'Approve Exchange' }],
      'approved': [{ value: 'picked_up', label: 'Mark as Picked Up' }],
      'picked_up': [{ value: 'shipped', label: 'Mark as Shipped' }],
      'shipped': [{ value: 'outForDelivery', label: 'Mark Out for Delivery' }],
      'outForDelivery': [{ value: 'delivered', label: 'Mark as Delivered' }]
    };
    return actionMap[currentStatus] || [];
  };

  return (
    <div>
      {currentNeedsHandling && hasExchangesToHandle && (
        <button
          onClick={() => setIsModalOpen(true)}
          disabled={loading}
          className="inline-flex cursor-pointer items-center px-2.5 py-1 text-xs font-medium rounded-full border transition-all hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-1 bg-green-50 text-green-700 border-green-200"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-700 mr-2"></div>
              Loading...
            </>
          ) : (
            'Handle Exchange'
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
                  Handle Exchange Request
                </h3>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-5 h-5 text-sm font-medium text-gray-700 cursor-pointer"
                >
                  <X />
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

                  {/* Exchange Item Details */}
                  {currentExchange && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-3">Exchange Item Details</h4>
                      <div className="bg-orange-50 border border-orange-200 p-4 rounded-md">
                        <div className="flex items-center space-x-3 mb-3">
                          {currentExchange.itemId?.image?.[0]?.url && (
                            <img 
                              src={currentExchange.itemId.image[0].url} 
                              alt={currentExchange.itemId.sku}
                              className="w-12 h-12 object-cover rounded-md"
                            />
                          )}
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{currentExchange.itemId?.sku}</p>
                            <p className="text-xs text-gray-600">{currentExchange.itemId?.subtitle}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Reason:</span>
                            <span className="text-sm font-medium text-orange-800">{currentExchange.reason}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">Status:</span>
                            <span className="text-sm font-medium text-orange-800 capitalize">
                              {getStatusDisplayText(currentExchange.status)}
                            </span>
                          </div>
                          {currentExchange.pickupDate && (
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Pickup Date:</span>
                              <span className="text-sm font-medium text-orange-800">{formatDate(currentExchange.pickupDate)}</span>
                            </div>
                          )}
                          {currentExchange.pickedUpDate && (
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Picked Up:</span>
                              <span className="text-sm font-medium text-orange-800">{formatDate(currentExchange.pickedUpDate)}</span>
                            </div>
                          )}
                          {currentExchange.exchangeShippedDate && (
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Shipped:</span>
                              <span className="text-sm font-medium text-orange-800">{formatDate(currentExchange.exchangeShippedDate)}</span>
                            </div>
                          )}
                          {currentExchange.exchangeDeliveredDate && (
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Delivered:</span>
                              <span className="text-sm font-medium text-orange-800">{formatDate(currentExchange.exchangeDeliveredDate)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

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
              <div className="w-80 px-6 py-4">
                <h4 className="text-sm font-medium text-gray-900 mb-4">Handle Exchange Request</h4>
                <div className="space-y-4">
                  {/* Exchange Item Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Exchange Item *
                    </label>
                    <select
                      name="selectedItemId"
                      value={selectedItemId}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                    >
                      <option value="">Select Item</option>
                      {currentOrder.exchanges?.map((exchange) => (
                        <option key={exchange.itemId._id} value={exchange.itemId._id}>
                          {exchange.itemId.sku} - {getStatusDisplayText(exchange.status)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Action Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Action *
                    </label>
                    <select
                      name="action"
                      value={formData.action}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      required
                      disabled={!selectedItemId}
                    >
                      <option value="">Select Action</option>
                      {selectedItemId && getNextActions(currentExchange?.status).map((action) => (
                        <option key={action.value} value={action.value}>
                          {action.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Pickup Date - Show only for approve action */}
                  {formData.action === 'approved' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pickup Date *
                      </label>
                      <input
                        type="date"
                        name="pickupdate"
                        value={formData.pickupdate}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        required
                      />
                    </div>
                  )}

                  {/* Current Status Info */}
                  {selectedItemId && currentExchange && (
                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="text-sm">
                        <span className="text-gray-600">Current Status: </span>
                        <span className="font-medium text-gray-900 capitalize">
                          {getStatusDisplayText(currentExchange.status)}
                        </span>
                      </div>
                      <div className="text-sm mt-1">
                        <span className="text-gray-600">Reason: </span>
                        <span className="font-medium text-gray-900">
                          {currentExchange.reason}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Buttons */}
                  <div className="flex flex-col space-y-3 pt-4">
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="w-full px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-1 flex gap-2 items-center justify-center disabled:opacity-50"
                    >
                      {isSubmitting ? <Loader2 className='w-4 h-4 animate-spin' /> : ""}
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
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HandleExchange;

