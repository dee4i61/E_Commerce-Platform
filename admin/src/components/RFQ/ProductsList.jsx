import React from 'react';
import { Package } from 'lucide-react';

const ProductsList = ({ products }) => {
  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-gray-900 flex items-center">
        <Package className="h-5 w-5 mr-2 text-gray-500" />
        Products Requested
      </h4>
      <div className="bg-gray-50 rounded-lg p-4">
        {products.map((product, index) => (
          <div key={index} className="flex justify-between items-center py-2">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{product.sku}</p>
            </div>
            <div className="text-sm text-gray-600">
              Qty: <span className="font-medium">{product.quantity}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductsList;