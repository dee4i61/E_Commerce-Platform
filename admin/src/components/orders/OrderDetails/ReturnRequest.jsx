import React from 'react';
import { 
  RefreshCw, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Package, 
  Calendar,
  DollarSign 
} from 'lucide-react';

const ReturnRequest = ({ returns, formatDate }) => {
  if (!returns || !returns.status) {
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
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'requested':
        return <Clock className="h-4 w-4" />;
      case 'approved':
        return <CheckCircle className="h-4 w-4" />;
      case 'rejected':
        return <XCircle className="h-4 w-4" />;
      case 'completed':
        return <Package className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-red-50 to-pink-50 px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <RefreshCw className="h-5 w-5 text-red-600" />
          Return Request
        </h3>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className={`p-2 rounded-full ${getStatusIconColor(returns.status)}`}>
                {getStatusIcon(returns.status)}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <p className="font-semibold text-gray-800 capitalize">
                  Return {returns.status}
                </p>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(returns.status)}`}>
                  {returns.status}
                </span>
              </div>

              {returns.reason && (
                <div className="mb-3">
                  <p className="text-sm text-gray-600 mb-1">Reason:</p>
                  <p className="text-sm bg-gray-50 p-2 rounded border-l-4 border-red-400">
                    {returns.reason}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                {returns.pickupDate ? (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-500" />
                    <span>Pickup Date: {formatDate(returns.pickupDate)}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span>Pickup Date: Not scheduled</span>
                  </div>
                )}

                {returns.processedAt && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-green-500" />
                    <span>Processed: {formatDate(returns.processedAt)}</span>
                  </div>
                )}
              </div>

              {returns.refundAmount && (
                <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-800">
                      Refund Amount: ₹{returns.refundAmount}
                    </span>
                  </div>
                </div>
              )}

              {returns.adminNotes && (
                <div className="mt-3">
                  <p className="text-sm text-gray-600 mb-1">Admin Notes:</p>
                  <p className="text-sm bg-blue-50 p-2 rounded border-l-4 border-blue-400">
                    {returns.adminNotes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnRequest;