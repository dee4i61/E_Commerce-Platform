import React from 'react';
import { User, Mail, Phone, Building } from 'lucide-react';

const CustomerInfo = ({ customer }) => {
  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-gray-900 flex items-center">
        <User className="h-5 w-5 mr-2 text-gray-500" />
        Customer Information
      </h4>
      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
        <div className="flex items-center">
          <User className="h-4 w-4 text-gray-400 mr-3" />
          <span className="text-sm text-gray-900">{customer.name || 'N/A'}</span>
        </div>
        <div className="flex items-center">
          <Mail className="h-4 w-4 text-gray-400 mr-3" />
          <span className="text-sm text-gray-900">{customer.email || 'N/A'}</span>
        </div>
        <div className="flex items-center">
          <Phone className="h-4 w-4 text-gray-400 mr-3" />
          <span className="text-sm text-gray-900">{customer.phoneNo || 'N/A'}</span>
        </div>
        <div className="flex items-center">
          <Building className="h-4 w-4 text-gray-400 mr-3" />
          <span className="text-sm text-gray-900">{customer.companyname || 'N/A'}</span>
        </div>
      </div>
    </div>
  );
};

export default CustomerInfo;