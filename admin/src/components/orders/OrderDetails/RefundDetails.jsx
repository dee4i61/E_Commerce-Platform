import React from 'react';
import { 
  DollarSign, 
  Clock, 
  CheckCircle, 
  XCircle, 
  CreditCard,
  Calendar,
  ArrowLeft
} from 'lucide-react';

const RefundDetails = ({ refundDetails, formatDate }) => {
  if (!refundDetails || !refundDetails.refundStatus) {
    return null;
  }

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'refunded':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIconColor = (status) => {
    switch (status.toLowerCase()) {
      case 'refunded':
        return 'bg-green-100 text-green-600';
      case 'processing':
        return 'bg-yellow-100 text-yellow-600';
      case 'failed':
        return 'bg-red-100 text-red-600';
      case 'pending':
        return 'bg-blue-100 text-blue-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'refunded':
        return <CheckCircle className="h-4 w-4" />;
      case 'processing':
        return <Clock className="h-4 w-4" />;
      case 'failed':
        return <XCircle className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getMethodIcon = (method) => {
    switch (method?.toLowerCase()) {
      case 'upi':
        return <CreditCard className="h-4 w-4 text-purple-500" />;
      case 'card':
      case 'credit card':
      case 'debit card':
        return <CreditCard className="h-4 w-4 text-blue-500" />;
      case 'bank':
      case 'bank transfer':
        return <ArrowLeft className="h-4 w-4 text-green-500" />;
      default:
        return <DollarSign className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-green-600" />
          Refund Details
        </h3>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className={`p-2 rounded-full ${getStatusIconColor(refundDetails.refundStatus)}`}>
                {getStatusIcon(refundDetails.refundStatus)}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-3">
                <p className="font-semibold text-gray-800">
                  Refund {refundDetails.refundStatus}
                </p>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(refundDetails.refundStatus)}`}>
                  {refundDetails.refundStatus}
                </span>
              </div>

              {/* Refund Amount */}
              <div className="mb-4 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    <span className="text-lg font-semibold text-green-800">
                      ₹{refundDetails.amount?.toLocaleString()}
                    </span>
                  </div>
                  <span className="text-sm text-green-600 font-medium">
                    Refund Amount
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                {/* Refund Date */}
                {refundDetails.date && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-500" />
                    <span>Date: {formatDate ? formatDate(refundDetails.date) : new Date(refundDetails.date).toLocaleDateString()}</span>
                  </div>
                )}

                {/* Payment Method */}
                {refundDetails.method && (
                  <div className="flex items-center gap-2">
                    {getMethodIcon(refundDetails.method)}
                    <span>Method: {refundDetails.method}</span>
                  </div>
                )}
              </div>

              {/* Refund Destination */}
              {refundDetails.refundTo && (
                <div className="mt-3">
                  <p className="text-sm text-gray-600 mb-1">Refunded To:</p>
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <div className="flex items-center gap-2">
                      {getMethodIcon(refundDetails.method)}
                      <span className="text-sm font-medium text-gray-800">
                        {refundDetails.refundTo}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Additional Info for Different Statuses */}
              {refundDetails.refundStatus.toLowerCase() === 'processing' && (
                <div className="mt-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-sm text-yellow-800">
                    Your refund is being processed. It may take 3-5 business days to reflect in your account.
                  </p>
                </div>
              )}

              {refundDetails.refundStatus.toLowerCase() === 'failed' && (
                <div className="mt-3 p-3 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-sm text-red-800">
                    Refund failed. Please contact customer support for assistance.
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

export default RefundDetails;