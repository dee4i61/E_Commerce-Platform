import React from 'react';

const TopSellingProductsTable = ({topSellingProducts}) => {
  

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const getCustomerTypeBadge = (customerTypes) => {
    if (customerTypes.includes('b2b') && customerTypes.includes('b2c')) {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">Both</span>;
    } else if (customerTypes.includes('b2b')) {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">B2B</span>;
    } else {
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">B2C</span>;
    }
  };

 

  return (
    <div className=" text-gray-900">
      <div className="w-full h-full ">

        <div className=" overflow-x-auto ">
          <table className="w-full  text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-2 text-sm font-medium">#</th>
                <th className="text-left py-3 px-2 text-sm font-medium min-w-[180px]">Product</th>
                <th className="text-left py-3 px-2 text-sm font-medium">Qty</th>
                <th className="text-left py-3 px-2 text-sm font-medium">Price</th>
                <th className="text-left py-3 px-2 text-sm font-medium">Type</th>
                <th className="text-left py-3 px-2 text-sm font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {topSellingProducts.map((product, index) => (
                <tr
                  key={product.subProduct._id}
                  className={
                    index !== topSellingProducts.length - 1
                      ? "border-b border-gray-200 hover:bg-gray-50"
                      : "hover:bg-gray-50"
                  }
                >
                  <td className="py-4 px-2">
                    <div className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                      index === 0 ? 'bg-yellow-100 text-yellow-800' :
                      index === 1 ? 'bg-gray-100 text-gray-800' :
                      index === 2 ? 'bg-orange-100 text-orange-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {index + 1}
                    </div>
                  </td>
                  <td className="py-2 px-2">
                    <div className="flex items-center space-x-2">
                      <img
                        src={product.subProduct.image[0]?.url}
                        alt={product.subProduct.sku}
                        className="w-8 h-8 rounded object-cover flex-shrink-0"
                        onError={(e) => {
                          e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xMiAxMkwyMCAxMk0xMiAyMEwyMCAyMCIgc3Ryb2tlPSIjOUI5QjlCIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgo8L3N2Zz4K';
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-xs text-gray-900 truncate">{product.subProduct.sku}</div>
                        <div className="text-xs text-gray-500 truncate">{product.subProduct.subtitle}</div>
                        <div className="flex items-center space-x-1 mt-1">
                          <span className="text-xs text-gray-400 line-through">₹{product.subProduct.mrp}</span>
                          <span className="text-xs font-semibold text-green-600">₹{product.subProduct.saleingPrice}</span>
                          <span className="text-xs bg-red-100 text-red-700 px-1 rounded">{product.subProduct.discount}%</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2 px-2">
                    <span className="font-semibold text-sm">{product.quantity}</span>
                    <div className="text-xs text-gray-500">units</div>
                  </td>
                  <td className="py-2 px-2">
                    <div className="text-sm font-semibold text-green-600">
                      {formatCurrency(product.subProduct.saleingPrice * product.quantity)}
                    </div>
                    <div className="text-xs text-gray-500">revenue</div>
                  </td>
                  <td className="py-2 px-2">
                    {getCustomerTypeBadge(product.subProduct.customerType)}
                  </td>
                  <td className="py-2 px-2">
                    <div className="flex flex-col space-y-1">
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${
                        product.subProduct.isActive 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {product.subProduct.isActive ? 'Active' : 'Inactive'}
                      </span>
                      {product.subProduct.highlights && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-700">
                          ⭐
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex justify-between items-center text-xs text-gray-500">
          <div>Top {topSellingProducts.length} products</div>
          <div>{topSellingProducts.reduce((sum, product) => sum + product.quantity, 0)} total units</div>
        </div>
      </div>
    </div>
  );
};

export default TopSellingProductsTable;