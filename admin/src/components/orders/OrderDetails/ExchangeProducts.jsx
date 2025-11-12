import React from 'react';
import { 
  ArrowLeftRight, 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Calendar, 
  Truck 
} from 'lucide-react';

const ExchangeProducts = ({ exchanges, formatDate }) => {
  if (!exchanges || exchanges.length === 0) {
    return null;
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'requested':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'processing':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIconColor = (status) => {
    switch (status) {
      case 'requested':
        return 'bg-yellow-100 text-yellow-600';
      case 'approved':
        return 'bg-green-100 text-green-600';
      case 'rejected':
        return 'bg-red-100 text-red-600';
      case 'completed':
        return 'bg-blue-100 text-blue-600';
      case 'processing':
        return 'bg-purple-100 text-purple-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'requested':
        return <Clock className="h-3 w-3" />;
      case 'approved':
        return <CheckCircle className="h-3 w-3" />;
      case 'rejected':
        return <XCircle className="h-3 w-3" />;
      case 'completed':
        return <CheckCircle className="h-3 w-3" />;
      case 'processing':
        return <RefreshCw className="h-3 w-3" />;
      default:
        return <Package className="h-3 w-3" />;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <ArrowLeftRight className="h-5 w-5 text-blue-600" />
          Exchange Requests
        </h3>
      </div>
      <div className="p-6">
        <div className="space-y-6">
          {exchanges.map((exchange, index) => (
            <div 
              key={exchange._id || index} 
              className="border border-gray-100 rounded-lg p-4 hover:shadow-sm transition-shadow"
            >
              <div className="flex items-start gap-4">
                {/* Product Image */}
                <div className="flex-shrink-0">
                  {exchange.itemId?.image?.[0]?.url ? (
                    <img 
                      src={exchange.itemId.image[0].url} 
                      alt={exchange.itemId.sku || 'Product'} 
                      className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Package className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                </div>
                
                {/* Exchange Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-medium text-gray-900 truncate">
                        {exchange.itemId?.sku || 'Product'}
                      </h4>
                      {exchange.itemId?.subtitle && (
                        <p className="text-sm text-gray-500 mt-1">
                          {exchange.itemId.subtitle}
                        </p>
                      )}
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ml-2 ${getStatusColor(exchange.status)}`}>
                      {exchange.status}
                    </span>
                  </div>
                  
                  {/* Exchange Status with Icon */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`p-1.5 rounded-full ${getStatusIconColor(exchange.status)}`}>
                      {getStatusIcon(exchange.status)}
                    </div>
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      Exchange {exchange.status}
                    </span>
                  </div>
                  
                  {/* Exchange Reason */}
                  {exchange.reason && (
                    <div className="mb-3">
                      <p className="text-sm text-gray-600 mb-1">Reason:</p>
                      <p className="text-sm bg-orange-50 p-2 rounded border-l-4 border-orange-400">
                        {exchange.reason}
                      </p>
                    </div>
                  )}
                  
                  {/* Additional Exchange Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                    {exchange.requestedDate && (
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-blue-500" />
                        <span>Requested: {formatDate(exchange.requestedDate)}</span>
                      </div>
                    )}
                    
                    {exchange.pickupDate && (
                      <div className="flex items-center gap-2">
                        <Truck className="h-4 w-4 text-green-500" />
                        <span>Pickup: {formatDate(exchange.pickupDate)}</span>
                      </div>
                    )}
                    
                    {exchange.processedDate && (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span>Processed: {formatDate(exchange.processedDate)}</span>
                      </div>
                    )}
                    
                    {exchange.newItemId && (
                      <div className="flex items-center gap-2">
                        <ArrowLeftRight className="h-4 w-4 text-blue-500" />
                        <span>New Item: {exchange.newItemId.sku || 'Selected'}</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Admin Notes */}
                  {exchange.adminNotes && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-600 mb-1">Admin Notes:</p>
                      <p className="text-sm bg-blue-50 p-2 rounded border-l-4 border-blue-400">
                        {exchange.adminNotes}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ExchangeProducts;