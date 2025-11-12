import React from 'react';
import RFQCard from './RFQCard';

const RFQList = ({ rfqs, onAcceptRfq, onRejectRfq,onCreateQuot,acceptLoading,rejectLoading,handleShowRfq }) => {
  if (rfqs.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <div className="text-gray-400 mb-4">
          <svg className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No RFQs found</h3>
        <p className="text-gray-500">No RFQs match your current search and filter criteria.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {rfqs.map((rfq) => (
        <RFQCard
          key={rfq._id}
          rfq={rfq}
          onAcceptRfq={onAcceptRfq}
          onRejectRfq={onRejectRfq}
          onCreateQuot ={onCreateQuot}
          acceptLoading ={acceptLoading}
          rejectLoading = {rejectLoading}
          handleShowRfq = {handleShowRfq}
        />
      ))}
    </div>
  );
};

export default RFQList;