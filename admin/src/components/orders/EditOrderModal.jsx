import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Loader2, Calendar, X, Package } from "lucide-react";
import HandleExchange from "./HandleExchange";
import HandleReturn from "./HandleReturn";
import HandleRefund from "./HandleRefund";

const OrderStatusDropdown = ({ order, onUpdateOrder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showPackageForm, setShowPackageForm] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [estimatedDate, setEstimatedDate] = useState("");
  const [packageDimensions, setPackageDimensions] = useState({
    length: "",
    width: "",
    height: "",
    weight: "",
  });
  const [showTooltip, setShowTooltip] = useState(false); // State for tooltip visibility
  const dropdownRef = useRef(null);

  const statusOptions = [
    { value: "Pending", label: "Pending", color: "bg-amber-50 text-amber-700 border-amber-200" },
    { value: "Packed", label: "Packed", color: "bg-sky-50 text-sky-700 border-sky-200" },
    { value: "Shipped", label: "Shipped", color: "bg-violet-50 text-violet-700 border-violet-200" },
    { value: "OutForDelivery", label: "Out for Delivery", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
    { value: "Delivered", label: "Delivered", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    { value: "Cancelled", label: "Cancelled", color: "bg-rose-50 text-rose-700 border-rose-200" },
  ];

  const statusesWithEstimatedDates = ["Packed", "Shipped", "OutForDelivery"];
  const nonCancellableStatuses = ["Shipped", "OutForDelivery", "Delivered"]; // Statuses where BlueDart tooltip applies

  const currentStatus = statusOptions.find((s) => s.value === order.orderStatus) || statusOptions[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setShowTooltip(false); // Hide tooltip when clicking outside
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getEstimatedDate = (status) => {
    const today = new Date();
    let daysToAdd = 0;

    switch (status) {
      case "Packed":
        daysToAdd = 1;
        break;
      case "Shipped":
        daysToAdd = 3;
        break;
      case "OutForDelivery":
        daysToAdd = 1;
        break;
      default:
        return null;
    }

    const estimatedDate = new Date(today);
    estimatedDate.setDate(today.getDate() + daysToAdd);
    return estimatedDate.toISOString().split("T")[0];
  };

  const handleStatusChange = async (newStatus) => {
    if (newStatus === order.orderStatus || isUpdating) return;

    if (newStatus === "Shipped") {
      setSelectedStatus(newStatus);
      setEstimatedDate(getEstimatedDate(newStatus));
      setPackageDimensions({ length: "", width: "", height: "", weight: "" });
      setShowPackageForm(true);
      setIsOpen(false);
      return;
    }

    if (statusesWithEstimatedDates.includes(newStatus)) {
      setSelectedStatus(newStatus);
      setEstimatedDate(getEstimatedDate(newStatus));
      setShowDatePicker(true);
      setIsOpen(false);
      return;
    }

    setIsUpdating(true);
    try {
      await onUpdateOrder(order._id, { status: newStatus });
    } catch (error) {
      console.error("Failed to update order status:", error);
    } finally {
      setIsUpdating(false);
      setIsOpen(false);
    }
  };

  const handleDateSubmit = async () => {
    if (!selectedStatus || !estimatedDate || isUpdating) return;

    setIsUpdating(true);
    try {
      const updateData = {
        status: selectedStatus,
        estimatedDelivery: estimatedDate,
      };
      await onUpdateOrder(order._id, updateData);
    } catch (error) {
      console.error("Failed to update order status:", error);
    } finally {
      setIsUpdating(false);
      setShowDatePicker(false);
      setSelectedStatus(null);
      setEstimatedDate("");
    }
  };

  const handlePackageSubmit = async () => {
    if (!selectedStatus || !estimatedDate || isUpdating) return;

    const { length, width, height, weight } = packageDimensions;
    if (!length || !width || !height || !weight) {
      alert("Please fill in all package dimensions and weight");
      return;
    }

    setIsUpdating(true);
    try {
      const updateData = {
        status: selectedStatus,
        estimatedDelivery: estimatedDate,
        dimensions: {
          length: parseFloat(length),
          breadth: parseFloat(width),
          height: parseFloat(height),
          actualWeight: parseFloat(weight),
        },
      };
      await onUpdateOrder(order._id, updateData);
    } catch (error) {
      console.error("Failed to update order status:", error);
    } finally {
      setIsUpdating(false);
      setShowPackageForm(false);
      setSelectedStatus(null);
      setEstimatedDate("");
      setPackageDimensions({ length: "", width: "", height: "", weight: "" });
    }
  };

  const handleDateCancel = () => {
    setShowDatePicker(false);
    setSelectedStatus(null);
    setEstimatedDate("");
  };

  const handlePackageCancel = () => {
    setShowPackageForm(false);
    setSelectedStatus(null);
    setEstimatedDate("");
    setPackageDimensions({ length: "", width: "", height: "", weight: "" });
  };

  const handlePackageDimensionChange = (field, value) => {
    setPackageDimensions((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (order.orderStatus === "Return Requested") {
    return <HandleReturn orderId={order._id} />;
  }

  if (order.orderStatus === "Exchange Requested") {
    return <HandleExchange orderId={order._id} needsHandling={true} />;
  }

  if (order.orderStatus === "Cancelled" && !order.isRefunded && order.paymentInfo.status === "success") {
    return <HandleRefund orderId={order._id} />;
  }

  if (["Exchange", "Returned", "Cancelled",'reject'].includes(order.orderStatus)) {
    const statusStyles = {
      Exchange: "border-yellow-400 text-yellow-700 bg-yellow-50",
      "Exchange Requested": "border-yellow-300 text-yellow-600 bg-yellow-50",
      Returned: "border-green-400 text-green-700 bg-green-50",
      "Return Requested": "border-green-300 text-green-600 bg-green-50",
      Cancelled: "border-red-400 text-red-700 bg-red-50",
      reject: "border-red-400 text-red-700 bg-red-50",
    };

    return (
      <div className="col-span-2 relative">
        <button
          type="button"
          className={`inline-flex cursor-not-allowed items-center px-2.5 py-1 text-xs font-medium rounded-full border transition-all hover:shadow-sm  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${statusStyles[order.orderStatus]}`}
          disabled
        >
          {order.orderStatus === 'reject' ? "Return Rejected" : order.orderStatus}
        </button>
      </div>
    );
  }

  return (
    <div className="col-span-2 relative">
      {showDatePicker && (
        <div className="absolute right-21 w-72 bg-white rounded-lg shadow-lg border border-gray-200 z-50 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium text-gray-900">Set Estimated Date</span>
            </div>
            <button
              onClick={handleDateCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-3">
            <div className="flex items-center space-x-2 mb-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  statusOptions.find((s) => s.value === selectedStatus)?.color.split(" ")[0]
                } border`}
              ></div>
              <span className="text-xs text-gray-600">
                Changing to: <span className="font-medium text-gray-900">{selectedStatus}</span>
              </span>
            </div>
            <input
              type="date"
              value={estimatedDate}
              onChange={(e) => setEstimatedDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end space-x-2">
            <button
              onClick={handleDateCancel}
              disabled={isUpdating}
              className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleDateSubmit}
              disabled={isUpdating || !estimatedDate}
              className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                  Updating...
                </>
              ) : (
                "Update"
              )}
            </button>
          </div>
        </div>
      )}

      {showPackageForm && (
        <div className="absolute right-21 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Package className="h-4 w-4 text-violet-500" />
              <span className="text-sm font-medium text-gray-900">Package Details</span>
            </div>
            <button
              onClick={handlePackageCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-3">
            <div className="flex items-center space-x-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-violet-50 border border-violet-200"></div>
              <span className="text-xs text-gray-600">
                Changing to: <span className="font-medium text-gray-900">Shipped</span>
              </span>
            </div>

            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Estimated Delivery Date
              </label>
              <input
                type="date"
                value={estimatedDate}
                onChange={(e) => setEstimatedDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700 mb-2">
                Package Dimensions & Weight
              </label>

              <div className="grid grid-cols-2 gap-2 mb-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Length (cm)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="0.0"
                    value={packageDimensions.length}
                    onChange={(e) => handlePackageDimensionChange("length", e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-600 mb-1">Width (cm)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="0.0"
                    value={packageDimensions.width}
                    onChange={(e) => handlePackageDimensionChange("width", e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Height (cm)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="0.0"
                    value={packageDimensions.height}
                    onChange={(e) => handlePackageDimensionChange("height", e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-600 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={packageDimensions.weight}
                    onChange={(e) => handlePackageDimensionChange("weight", e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2">
            <button
              onClick={handlePackageCancel}
              disabled={isUpdating}
              className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handlePackageSubmit}
              disabled={
                isUpdating ||
                !estimatedDate ||
                !packageDimensions.length ||
                !packageDimensions.width ||
                !packageDimensions.height ||
                !packageDimensions.weight
              }
              className="px-3 py-1.5 text-xs font-medium text-white bg-violet-600 hover:bg-violet-700 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                  Updating...
                </>
              ) : (
                "Ship Order"
              )}
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center space-x-2">
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => !isUpdating && setIsOpen(!isOpen)}
            disabled={isUpdating}
            className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full border transition-all hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed ${currentStatus.color}`}
          >
            {isUpdating ? (
              <Loader2 className="h-3 w-3 animate-spin mr-1" />
            ) : (
              <ChevronDown
                className={`h-3 w-3 mr-1 transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            )}
            <span className="truncate max-w-20">{currentStatus.label}</span>
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-50 py-1">
              {statusOptions.map((status) => (
                <div
                  key={status.value}
                  className="relative"
                  onMouseEnter={() =>
                    status.value === "Cancelled" &&
                    nonCancellableStatuses.includes(order.orderStatus) &&
                    setShowTooltip(true)
                  }
                  onMouseLeave={() => setShowTooltip(false)}
                >
                  <button
                    onClick={() => handleStatusChange(status.value)}
                    className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-50 flex items-center justify-between transition-colors ${
                      status.value === order.orderStatus ? "bg-blue-50" : ""
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-2 h-2 rounded-full ${status.color.split(" ")[0]} border`}
                      ></div>
                      <span className="text-gray-700">{status.label}</span>
                    </div>
                    {status.value === order.orderStatus && (
                      <Check className="h-3 w-3 text-blue-600" />
                    )}
                  </button>
                  {status.value === "Cancelled" &&
                    nonCancellableStatuses.includes(order.orderStatus) &&
                    showTooltip && (
                      <div className="absolute left-0 top-full mt-1 w-60 bg-gray-800 text-white text-xs rounded-md p-2 shadow-lg z-50">
                        The order has been successfully cancelled for the customer. To cancel the BlueDart shipment, please contact BlueDart support.
                      </div>
                    )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderStatusDropdown;