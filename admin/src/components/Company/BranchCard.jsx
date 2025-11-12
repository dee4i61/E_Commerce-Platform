import { motion } from 'framer-motion';
import { Edit3, MapPin, Mail, Phone, CreditCard, Truck, Calendar, Hash } from 'lucide-react';

export default function BranchCard({ branch, onEdit, loading }) {
  // Helper function to format address object to string
  const formatAddress = (address) => {
    if (!address) return 'Address not available';
    
    const parts = [
      address.street,
      address.city,
      address.state,
      address.country,
      address.pincode
    ].filter(Boolean);
    
    return parts.join(', ');
  };

  // Helper function to format date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <motion.div
      whileHover={{ y: -5, shadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" }}
      className="overflow-hidden rounded-xl bg-white p-6 shadow-lg transition-all duration-300 hover:shadow-2xl"
    >
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 mb-1">
            {branch.companyName}
          </h3>
          <div className="flex items-center space-x-2">
            <Hash className="h-3 w-3 text-gray-400" />
            <p className="text-xs text-gray-500">GST: {branch.gstNumber}</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onEdit(branch)}
          disabled={loading}
          className="rounded-lg bg-gray-100 p-2 text-gray-600 transition-all hover:bg-blue-100 hover:text-blue-600 disabled:opacity-50"
        >
          <Edit3 className="h-4 w-4" />
        </motion.button>
      </div>

      {/* Content */}
      <div className="space-y-3">
        <div className="flex items-start space-x-3">
          <MapPin className="h-4 w-4 mt-1 text-gray-400 flex-shrink-0" />
          <p className="text-sm text-gray-700">{formatAddress(branch.address)}</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
          <p className="text-sm text-gray-700 truncate">{branch.email}</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
          <p className="text-sm text-gray-700">{branch.phoneNo}</p>
        </div>
      </div>

      {/* Shipping Info */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <Truck className="h-4 w-4 text-green-600" />
            <span className="text-gray-600">Min Amount:</span>
            <span className="font-semibold text-gray-900">
              ₹{branch.shipping?.minAmount || 0}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <CreditCard className="h-4 w-4 text-blue-600" />
            <span className="text-gray-600">Charge:</span>
            <span className="font-semibold text-gray-900">
              ₹{branch.shipping?.shippingCharge || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Metadata Info */}
      {(branch.createdAt || branch.updatedAt) && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-500">
            {branch.createdAt && (
              <div className="flex items-center space-x-1">
                <Calendar className="h-3 w-3" />
                <span>Created: {formatDate(branch.createdAt)}</span>
              </div>
            )}
            {branch.updatedAt && (
              <div className="flex items-center space-x-1">
                <Calendar className="h-3 w-3" />
                <span>Updated: {formatDate(branch.updatedAt)}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Blue Dart Token Status */}
      {branch.blueDartToken && (
        <div className="mt-2">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-xs text-green-600 font-medium">Blue Dart Connected</span>
          </div>
        </div>
      )}
    </motion.div>
  );
}
