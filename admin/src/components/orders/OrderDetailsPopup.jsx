import { useEffect, useState } from "react";
import {
  Package,
  MapPin,
  CreditCard,
  Tag,
  X,
  Clock,
  User,
  Calendar,
  Truck,
  Receipt,
  CheckCircle,
  AlertCircle,
  Gift,
  Phone,
  Mail,
  Home,
  RefreshCw,
  Edit,
  Save,
  XCircle,
} from "lucide-react";
import { getOrderById } from "@/services/orders";
import { updateOrderAddress } from "@/services/orders";
import ExchangeProducts from "./OrderDetails/ExchangeProducts";
import ReturnRequest from "./OrderDetails/ReturnRequest";
import RefundDetails from "./OrderDetails/RefundDetails";
import OrderTrackingPopup from "./OrderDetails/OrderTrackingPopup";
import { toast } from "../Tost/Tost";

// Move AddressForm component OUTSIDE of the main component
const AddressForm = ({ 
  addressData, 
  onChange, 
  addressType, 
  onSave, 
  onCancel, 
  isUpdating 
}) => (
  <div className="space-y-4">
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
      <textarea
        value={addressData.addressLine1 || ''}
        onChange={(e) => onChange('addressLine1', e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="Street Address"
        rows="2"
      />
    </div>
    
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
        <input
          type="text"
          value={addressData.city || ''}
          onChange={(e) => onChange('city', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="City"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
        <input
          type="text"
          value={addressData.state || ''}
          onChange={(e) => onChange('state', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="State"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Pincode</label>
        <input
          type="text"
          value={addressData.pincode || ''}
          onChange={(e) => onChange('pincode', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Pincode"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
        <input
          type="text"
          value={addressData.country || ''}
          onChange={(e) => onChange('country', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Country"
        />
      </div>
    </div>
    
    <div className="flex gap-3 pt-4">
      <button
        onClick={() => onSave(addressType)}
        disabled={isUpdating}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
      >
        {isUpdating ? (
          <RefreshCw className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        {isUpdating ? 'Updating...' : 'Save Changes'}
      </button>
      <button
        onClick={() => onCancel(addressType)}
        disabled={isUpdating}
        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 transition-colors flex items-center gap-2"
      >
        <XCircle className="h-4 w-4" />
        Cancel
      </button>
    </div>
  </div>
);

const OrderDetailsPopup = ({ orderId, isOpen, onClose }) => {
  const [order, setorder] = useState({});
  const [loading, setLoading] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  
  // Address editing states
  const [editingShipping, setEditingShipping] = useState(false);
  const [editingBilling, setEditingBilling] = useState(false);
  const [updatingAddress, setUpdatingAddress] = useState(false);
  
  // Form data for addresses (excluding name, phone, email)
  const [shippingFormData, setShippingFormData] = useState({});
  const [billingFormData, setBillingFormData] = useState({});

  const fetchOrder = async () => {
    if (!orderId) {
      return;
    }
    setLoading(true);
    try {
      const response = await getOrderById(orderId);
      setorder(response);
      
      // Initialize form data with current addresses (excluding name, phone, email)
      const { name, phone, email, ...shippingRest } = response.shippingAddress || {};
      const { name: bName, phone: bPhone, email: bEmail, ...billingRest } = response.billingAddress || {};
      
      setShippingFormData(shippingRest);
      setBillingFormData(billingRest);
      
      console.log("datqa::", response);
    } catch (error) {
      console.log("error while fetching order by ID::", error);
    } finally {
      setLoading(false);
    }
  };

  // Check if editing is allowed based on order status
  const isEditingAllowed = () => {
    const status = order.orderStatus?.toLowerCase();
    return status === 'pending' || status === 'packed';
  };

  // Handle address form changes
  const handleShippingChange = (field, value) => {
    setShippingFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBillingChange = (field, value) => {
    setBillingFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Save address updates
  const handleSaveAddress = async (addressType) => {
    setUpdatingAddress(true);
    try {
      const updateData = {};
      
      if (addressType === 'shipping' || addressType === 'both') {
        // Keep original name, phone, email and only update other fields
        updateData.shippingAddress = {
          name: order.shippingAddress?.name,
          phone: order.shippingAddress?.phone,
          email: order.shippingAddress?.email,
          ...shippingFormData
        };
      }
      
      if (addressType === 'billing' || addressType === 'both') {
        // Keep original name, phone, email and only update other fields
        updateData.billingAddress = {
          name: order.billingAddress?.name,
          phone: order.billingAddress?.phone,
          email: order.billingAddress?.email,
          ...billingFormData
        };
      }

      const result = await updateOrderAddress(orderId, updateData);
      
      // Update the order state with new data
      setorder(prevOrder => ({
        ...prevOrder,
        shippingAddress: result.order.shippingAddress,
        billingAddress: result.order.billingAddress
      }));
      
      // Reset editing states
      if (addressType === 'shipping' || addressType === 'both') {
        setEditingShipping(false);
      }
      if (addressType === 'billing' || addressType === 'both') {
        setEditingBilling(false);
      }
      
      toast.success('Address updated successfully!');
    } catch (error) {
      console.error('Error updating address:', error);
      toast.error(error.message || 'Failed to update address');
    } finally {
      setUpdatingAddress(false);
    }
  };

  // Cancel editing
  const handleCancelEdit = (addressType) => {
    if (addressType === 'shipping') {
      const { name, phone, email, ...rest } = order.shippingAddress || {};
      setShippingFormData(rest);
      setEditingShipping(false);
    } else if (addressType === 'billing') {
      const { name, phone, email, ...rest } = order.billingAddress || {};
      setBillingFormData(rest);
      setEditingBilling(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  // Format functions (keeping original ones)
  const formatCurrency = (amount) => `₹${amount?.toFixed(2) || "0.00"}`;
  const formatDate = (date) => {
    const d = new Date(date);

    const isMidnight =
      d.getUTCHours() === 0 &&
      d.getUTCMinutes() === 0 &&
      d.getUTCSeconds() === 0 &&
      d.getUTCMilliseconds() === 0;

    return d.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      ...(isMidnight ? {} : { hour: "2-digit", minute: "2-digit" }),
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "text-yellow-600 bg-yellow-50 border-yellow-200",
      confirmed: "text-blue-600 bg-blue-50 border-blue-200",
      processing: "text-purple-600 bg-purple-50 border-purple-200",
      packed: "text-indigo-600 bg-indigo-50 border-indigo-200",
      shipped: "text-indigo-600 bg-indigo-50 border-indigo-200",
      delivered: "text-green-600 bg-green-50 border-green-200",
      cancelled: "text-red-600 bg-red-50 border-red-200",
    };
    return (
      colors[status?.toLowerCase()] ||
      "text-gray-600 bg-gray-50 border-gray-200"
    );
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <Clock className="h-4 w-4" />,
      confirmed: <CheckCircle className="h-4 w-4" />,
      processing: <Package className="h-4 w-4" />,
      packed: <Package className="h-4 w-4" />,
      shipped: <Truck className="h-4 w-4" />,
      delivered: <CheckCircle className="h-4 w-4" />,
      cancelled: <AlertCircle className="h-4 w-4" />,
    };
    return icons[status?.toLowerCase()] || <Clock className="h-4 w-4" />;
  };

  if (isOpen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden popup">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 text-white relative">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Order Details</h2>
                <p className="text-blue-100 text-sm">Order #{order._id}</p>
              </div>
              <div className="flex items-center gap-4">
                <div
                  className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                    order.orderStatus
                  )} bg-white`}
                >
                  <div className="flex items-center gap-1">
                    {getStatusIcon(order.orderStatus)}
                    <span className="capitalize">{order.orderStatus}</span>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white hover:text-gray-700 cursor-pointer hover:bg-opacity-20 rounded-full transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center flex flex-col items-center justify-center py-12 min-h-[calc(90vh-100px)]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading Order...</p>
            </div>
          ) : (
            <div className="overflow-y-auto max-h-[calc(90vh-100px)]">
              <div className="p-6 space-y-6">
                {/* Order Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Receipt className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-green-600 font-medium">
                          Payable Amount
                        </p>
                        <p className="text-2xl font-bold text-green-700">
                          {formatCurrency(order.payableAmount)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Package className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-blue-600 font-medium">
                          Total Items
                        </p>
                        <p className="text-2xl font-bold text-blue-700">
                          {order.items?.length || 0}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Calendar className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-purple-600 font-medium">
                          Order Date
                        </p>
                        <p className="text-sm font-bold text-purple-700">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-50 to-red-50 border border-orange-200 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <CreditCard className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-sm text-orange-600 font-medium">
                          Payment Method
                        </p>
                        <p className="text-lg font-bold text-orange-700">
                          {order.paymentInfo?.method || "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="space-y-6">
                    {/* Customer Information */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <User className="h-5 w-5 text-indigo-600" />
                          Customer Information
                        </h3>
                      </div>
                      <div className="p-6">
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <User className="h-4 w-4 text-gray-500" />
                            <span className="font-medium text-gray-800 capitalize">
                              {order.customer_id?.fullname?.firstname}{" "}
                              {order.customer_id?.fullname?.lastname}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Mail className="h-4 w-4 text-gray-500" />
                            <span className="text-gray-600">
                              {order.customer_id?.email}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Phone className="h-4 w-4 text-gray-500" />
                            <span className="text-gray-600">
                              {order.customer_id?.phoneNo}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Products Section */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <Package className="h-5 w-5 text-blue-600" />
                          Products Ordered
                        </h3>
                      </div>
                      <div className="p-6 space-y-4">
                        {order.items?.map((item, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            {item.productId?.image?.[0]?.url && (
                              <img
                                src={item.productId.image[0].url}
                                alt={item.productId.sku}
                                className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-gray-800 mb-1">
                                {item.productId?.sku}
                              </h4>
                              <p className="text-sm text-gray-500 mb-2">
                                {item.productId?.subtitle}
                              </p>
                              <div className="flex items-center gap-4">
                                <span className="text-sm text-gray-600 bg-white px-2 py-1 rounded-full">
                                  Qty: {item.quantity}
                                </span>
                                <span className="text-sm text-gray-600">
                                  {formatCurrency(item.pricePerUnit)} each
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-gray-800">
                                {formatCurrency(item.totalPrice)}
                              </p>
                              {item.pricePerUnit === 0 && (
                                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                                  FREE
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Coupon Information */}
                    {order.coupons && (
                      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 border-b border-gray-200">
                          <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <Gift className="h-5 w-5 text-green-600" />
                            Coupon Applied
                          </h3>
                        </div>
                        <div className="p-6">
                          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-bold text-green-700 text-lg">
                                {order.coupons.code}
                              </span>
                              <span className="text-sm text-green-600 bg-green-100 px-2 py-1 rounded-full capitalize">
                                {order.coupons.discountType}
                              </span>
                            </div>
                            {order.coupons.giftProduct && (
                              <div className="mt-3 flex items-center gap-3">
                                {order.coupons.giftProduct.image?.[0]?.url && (
                                  <img
                                    src={order.coupons.giftProduct.image[0].url}
                                    alt={order.coupons.giftProduct.sku}
                                    className="w-12 h-12 object-cover rounded-lg border border-green-200"
                                  />
                                )}
                                <div>
                                  <p className="font-medium text-green-800">
                                    Gift Product:
                                  </p>
                                  <p className="text-sm text-green-700">
                                    {order.coupons.giftProduct.sku}
                                  </p>
                                  <p className="text-xs text-green-600">
                                    {order.coupons.giftProduct.subtitle}
                                  </p>
                                </div>
                              </div>
                            )}
                            <p className="text-sm text-green-600 mt-2">
                              Minimum purchase:{" "}
                              {formatCurrency(order.coupons.minPurchaseAmount)}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <RefundDetails
                      refundDetails={order.refundDetails}
                      formatDate={formatDate}
                    />
                  </div>

                  {/* Right Column */}
                  <div className="space-y-6">
                    {/* Payment Summary */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <CreditCard className="h-5 w-5 text-purple-600" />
                          Payment Summary
                        </h3>
                      </div>
                      <div className="p-6 space-y-3">
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600">Subtotal</span>
                          <span className="font-semibold">
                            {formatCurrency(order.totalAmount)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600">Shipping Charge</span>
                          <span className="font-semibold">
                            {formatCurrency(order.shippingCharge)}
                          </span>
                        </div>
                        {order.discountAmount > 0 && (
                          <div className="flex justify-between items-center py-2 text-green-600">
                            <span>Discount</span>
                            <span className="font-semibold">
                              -{formatCurrency(order.discountAmount)}
                            </span>
                          </div>
                        )}
                        <div className="border-t border-gray-200 pt-3 mt-3">
                          <div className="flex justify-between items-center">
                            <span className="text-lg font-bold text-gray-800">
                              Payable Amount
                            </span>
                            <span className="text-xl font-bold text-blue-600">
                              {formatCurrency(order.payableAmount)}
                            </span>
                          </div>
                        </div>

                        {/* Payment Information */}
                        <div className="bg-gray-50 rounded-lg p-4 mt-4">
                          <h4 className="font-semibold text-gray-800 mb-2">
                            Payment Details
                          </h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Method:</span>
                              <span className="font-medium">
                                {order.paymentInfo?.method}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Status:</span>
                              <span
                                className={`font-medium ${
                                  order.paymentInfo?.status === "pending"
                                    ? "text-yellow-600"
                                    : "text-green-600"
                                } capitalize`}
                              >
                                {order.paymentInfo?.status}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Payment ID:</span>
                              <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                                {order.paymentInfo?.paymentId}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Updated Shipping Address with conditional Edit functionality */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <MapPin className="h-5 w-5 text-green-600" />
                            Shipping Address
                          </h3>
                          {!editingShipping && isEditingAllowed() && (
                            <button
                              onClick={() => setEditingShipping(true)}
                              className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm flex items-center gap-1"
                            >
                              <Edit className="h-3 w-3" />
                              Edit
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="p-6">
                        {editingShipping ? (
                          <AddressForm
                            addressData={shippingFormData}
                            onChange={handleShippingChange}
                            addressType="shipping"
                            onSave={handleSaveAddress}
                            onCancel={handleCancelEdit}
                            isUpdating={updatingAddress}
                          />
                        ) : (
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="space-y-2">
                              <p className="font-semibold text-gray-800 capitalize">
                                {order.shippingAddress?.name}
                              </p>
                              <div className="space-y-1 text-gray-600">
                                <p>{order.shippingAddress?.addressLine1}</p>
                                <p>
                                  {order.shippingAddress?.city},{" "}
                                  {order.shippingAddress?.state}
                                </p>
                                <p>
                                  {order.shippingAddress?.country} -{" "}
                                  {order.shippingAddress?.pincode}
                                </p>
                              </div>
                              <div className="pt-2 border-t border-gray-200 mt-3">
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                  <div className="flex items-center gap-1">
                                    <Phone className="h-3 w-3" />
                                    <span>{order.shippingAddress?.phone}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Mail className="h-3 w-3" />
                                    <span>{order.shippingAddress?.email}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Updated Billing Address with conditional Edit functionality */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <Home className="h-5 w-5 text-yellow-600" />
                            Billing Address
                          </h3>
                          {!editingBilling && isEditingAllowed() && (
                            <button
                              onClick={() => setEditingBilling(true)}
                              className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm flex items-center gap-1"
                            >
                              <Edit className="h-3 w-3" />
                              Edit
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="p-6">
                        {editingBilling ? (
                          <AddressForm
                            addressData={billingFormData}
                            onChange={handleBillingChange}
                            addressType="billing"
                            onSave={handleSaveAddress}
                            onCancel={handleCancelEdit}
                            isUpdating={updatingAddress}
                          />
                        ) : (
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="space-y-2">
                              <p className="font-semibold text-gray-800 capitalize">
                                {order.billingAddress?.name}
                              </p>
                              <div className="space-y-1 text-gray-600">
                                <p>{order.billingAddress?.addressLine1}</p>
                                <p>
                                  {order.billingAddress?.city},{" "}
                                  {order.billingAddress?.state}
                                </p>
                                <p>
                                  {order.billingAddress?.country} -{" "}
                                  {order.billingAddress?.pincode}
                                </p>
                              </div>
                              <div className="pt-2 border-t border-gray-200 mt-3">
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                  <div className="flex items-center gap-1">
                                    <Phone className="h-3 w-3" />
                                    <span>{order.billingAddress?.phone}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Mail className="h-3 w-3" />
                                    <span>{order.billingAddress?.email}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Rest of the components remain the same */}
                    {order.statusHistory?.length > 0 && (
                      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-gray-200">
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                              <Clock className="h-5 w-5 text-yellow-600" />
                              Order History
                            </h3>
                            <button
                              onClick={() => setShowTracking(true)}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2 text-sm"
                            >
                              <Truck className="h-4 w-4" />
                              Track Order
                            </button>
                          </div>
                        </div>
                        <div className="p-6">
                          <div className="space-y-4">
                            {order.statusHistory.map((entry, index) => (
                              <div
                                key={entry._id || index}
                                className="flex items-start gap-4"
                              >
                                <div className="flex-shrink-0">
                                  <div
                                    className={`p-2 rounded-full ${getStatusColor(
                                      entry.status
                                    )}`}
                                  >
                                    {getStatusIcon(entry.status)}
                                  </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <p className="font-semibold text-gray-800 capitalize">
                                      {entry.status}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                      {formatDate(entry.updatedAt)}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-4 text-sm text-gray-600">
                                    <div className="flex items-center gap-1">
                                      <User className="h-3 w-3" />
                                      <span>Updated by: {entry.userType}</span>
                                    </div>
                                    {entry.updatedBy && (
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                          {typeof entry.updatedBy === "object"
                                            ? entry.updatedBy.name ||
                                              entry.updatedBy.fullname
                                                .firstname +
                                                " " +
                                                entry.updatedBy.fullname
                                                  .lastname
                                            : entry.updatedBy}
                                        </span>
                                        {typeof entry.updatedBy === "object" &&
                                          entry.updatedBy.email && (
                                            <span className="text-xs text-gray-500">
                                              ({entry.updatedBy.email})
                                            </span>
                                          )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <ReturnRequest
                      returns={order.returns}
                      formatDate={formatDate}
                    />

                    <ExchangeProducts
                      exchanges={order.exchanges}
                      formatDate={formatDate}
                    />

                    {/* Additional Information */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <Tag className="h-5 w-5 text-gray-600" />
                          Order Status
                        </h3>
                      </div>
                      <div className="p-6 space-y-3">
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600">Order Status</span>
                          <span
                            className={`font-medium px-2 py-1 rounded-full text-sm ${getStatusColor(
                              order.orderStatus
                            )}`}
                          >
                            {order.orderStatus}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600">Cancelled</span>
                          <span
                            className={`font-medium ${
                              order.isCancelled
                                ? "text-red-600"
                                : "text-green-600"
                            }`}
                          >
                            {order.isCancelled ? "Yes" : "No"}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600">Refunded</span>
                          <span
                            className={`font-medium ${
                              order.isRefunded
                                ? "text-red-600"
                                : "text-green-600"
                            }`}
                          >
                            {order.isRefunded ? "Yes" : "No"}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600">Created</span>
                          <span className="font-medium">
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600">Last Updated</span>
                          <span className="font-medium">
                            {formatDate(order.updatedAt)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600">
                            Estimated Delivery
                          </span>
                          <span className="font-medium">
                            {formatDate(order.estimatedDelivery) || "none"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            >
              Close
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
              Print Order
            </button>
          </div>
        </div>

        <OrderTrackingPopup
          orderId={orderId}
          isOpen={showTracking}
          onClose={() => setShowTracking(false)}
        />
      </div>
    );
  }
};

export default OrderDetailsPopup;
