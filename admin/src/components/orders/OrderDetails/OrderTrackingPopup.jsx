'use client'

import { useState, useEffect } from "react";
import { X, MapPin, Clock, Package, CheckCircle, Loader, AlertTriangle, Truck, RefreshCw, Calendar } from "lucide-react";
import { trackOrder } from "@/services/orders";

const OrderTrackingPopup = ({ orderId, isOpen, onClose }) => {
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && orderId) {
      fetchTrackingData();
    }
  }, [isOpen, orderId]);

  const fetchTrackingData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await trackOrder(orderId);
      if (response.success) {
        setTrackingData(response.data.data.ShipmentData.Shipment[0]);
      } else {
        setError(response.error || "Failed to fetch tracking data");
      }
    } catch (err) {
      setError("Error fetching tracking information",err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    try {
      const [day, month, year] = dateString.split('-');
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${day} ${month} ${year}`;
    } catch {
      return dateString;
    }
  };

  const getStatusColor = (statusType) => {
    switch (statusType) {
      case 'IT': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'DL': return 'text-green-600 bg-green-50 border-green-200';
      case 'OD': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (statusType) => {
    switch (statusType) {
      case 'IT': return <Truck className="h-5 w-5" />;
      case 'DL': return <CheckCircle className="h-5 w-5" />;
      case 'OD': return <Package className="h-5 w-5" />;
      default: return <Clock className="h-5 w-5" />;
    }
  };

  const getScanIcon = (scanCode) => {
    const iconMap = {
      '001': <Package className="h-4 w-4" />,
      '003': <Truck className="h-4 w-4" />,
      '007': <MapPin className="h-4 w-4" />,
      '009': <CheckCircle className="h-4 w-4" />,
      '020': <MapPin className="h-4 w-4" />,
    };
    return iconMap[scanCode] || <Clock className="h-4 w-4" />;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Truck className="h-6 w-6" />
                Track Your Order
              </h2>
              <p className="text-blue-100 text-sm">Real-time shipment tracking</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:text-gray-700 hover:bg-opacity-20 rounded-full transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(85vh-100px)]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader className="h-8 w-8 text-blue-600 animate-spin mb-4" />
              <p className="text-gray-600">Loading tracking information...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12">
              <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
              <p className="text-red-600 font-medium mb-2">Unable to fetch tracking data</p>
              <p className="text-gray-500 text-sm mb-4">{error}</p>
              <button
                onClick={fetchTrackingData}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : trackingData ? (
            <div className="p-6 space-y-6">
              {/* Shipment Overview */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <div className="p-3 bg-blue-100 rounded-full">
                        <MapPin className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">Origin</p>
                    <p className="font-semibold text-gray-800">{trackingData.Origin}</p>
                    <p className="text-xs text-gray-500">{trackingData.OriginAreaCode}</p>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <div className="p-3 bg-green-100 rounded-full">
                        <MapPin className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">Destination</p>
                    <p className="font-semibold text-gray-800">{trackingData.Destination}</p>
                    <p className="text-xs text-gray-500">{trackingData.DestionationAreaCode}</p>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <div className={`p-3 rounded-full ${getStatusColor(trackingData.StatusType).includes('blue') ? 'bg-blue-100' : 
                        getStatusColor(trackingData.StatusType).includes('green') ? 'bg-green-100' : 'bg-orange-100'}`}>
                        {getStatusIcon(trackingData.StatusType)}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">Status</p>
                    <p className="font-semibold text-gray-800 text-sm">{trackingData.Status}</p>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <div className="p-3 bg-purple-100 rounded-full">
                        <Clock className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">Expected Delivery</p>
                    <p className="font-semibold text-gray-800">{trackingData.ExpectedDelivery}</p>
                  </div>
                </div>

                {/* Current Status Banner */}
                <div className={`mt-6 p-4 rounded-lg border-2 ${getStatusColor(trackingData.StatusType)}`}>
                  <div className="flex items-center gap-3">
                    {getStatusIcon(trackingData.StatusType)}
                    <div>
                      <p className="font-bold text-lg">{trackingData.Status}</p>
                      <p className="text-sm opacity-80">Waybill: {trackingData.WaybillNo}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipment Timeline */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-gray-600" />
                    Shipment Journey
                  </h3>
                </div>
                <div className="p-6">
                  <div className="relative">
                    {/* Timeline line */}
                    <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                    
                    <div className="space-y-6">
                      {trackingData.Scans.map((scan, index) => (
                        <div key={index} className="relative flex items-start gap-4">
                          {/* Timeline dot */}
                          <div className="relative z-10 flex-shrink-0">
                            <div className="w-12 h-12 bg-white border-4 border-blue-200 rounded-full flex items-center justify-center shadow-sm">
                              {getScanIcon(scan.ScanDetail.ScanCode)}
                            </div>
                          </div>
                          
                          {/* Content */}
                          <div className="flex-1 bg-gray-50 rounded-lg p-4 min-w-0">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 mb-2">
                              <h4 className="font-semibold text-gray-800">
                                {scan.ScanDetail.Scan}
                              </h4>
                              <div className="flex items-center gap-4 text-sm text-gray-600">
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  <span>{formatDate(scan.ScanDetail.ScanDate)}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  <span>{scan.ScanDetail.ScanTime}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 text-gray-600">
                              <MapPin className="h-4 w-4 flex-shrink-0" />
                              <span className="text-sm">{scan.ScanDetail.ScannedLocation}</span>
                            </div>
                            
                            <div className="mt-2 flex items-center gap-2">
                              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                Code: {scan.ScanDetail.ScanCode}
                              </span>
                              <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                                {scan.ScanDetail.ScanType}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Package className="h-5 w-5 text-blue-600" />
                    Shipment Details
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Product Type:</span>
                      <span className="font-medium">{trackingData.ProductType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Waybill Number:</span>
                      <span className="font-mono font-medium">{trackingData.WaybillNo}</span>
                    </div>
                  </div>
                </div>

                {trackingData.Instructions && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                    <h4 className="font-semibold text-yellow-800 mb-3 flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5" />
                      Instructions
                    </h4>
                    <p className="text-sm text-yellow-700">{trackingData.Instructions}</p>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-between items-center">
          <p className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleString()}
          </p>
          <div className="flex gap-3">
            <button
              onClick={fetchTrackingData}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTrackingPopup;
