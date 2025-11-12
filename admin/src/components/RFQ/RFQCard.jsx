import React from 'react';
import { FileText, CheckCircle, XCircle, Loader2, Download, Eye } from 'lucide-react';
import CustomerInfo from './CustomerInfo';
import ProductsList from './ProductsList';

const RFQCard = ({ rfq,onCreateQuot, handleShowRfq}) => {
  const getStatusColor = (status) => {
    if(status){
        return ('bg-green-100 text-green-800 border-green-200') 
    }else{
        return('bg-yellow-100 text-yellow-800 border-yellow-200')
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-6">
        {/* RFQ Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">{rfq.req_id}</h3>
              <p className="text-sm text-gray-500">Created: {formatDate(rfq.createdAt)}</p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(rfq.quotationSent)}`}>
            {rfq.quotationSent ? "Submitted" : "Pending"}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer Information */}
          <CustomerInfo customer={rfq.customer} />

          {/* Products Requested */}
          <ProductsList products={rfq.products} />
        </div>

        {/* Action Buttons */}
        {!rfq.quotationSent && (
           <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
             <button
              onClick={() => onCreateQuot(rfq)}
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Create Quotation
            </button>
          </div>
        )}
         {rfq.quotationSent && (
           <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
             <button
              onClick={() => handleShowRfq(rfq)}
              className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 border border-green-600 rounded-lg hover:bg-green-700 transition-colors"
            >
              <Eye className="h-4 w-4 mr-2" />
              View Quotation
            </button>
          </div>
        )}
       
        
      </div>
    </div>
  );
};

export default RFQCard;