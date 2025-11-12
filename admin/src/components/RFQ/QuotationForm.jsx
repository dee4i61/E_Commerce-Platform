import React, { useState } from 'react';
import { XCircle, Send, Loader2 } from 'lucide-react';
import ProductPricing from './ProductPricing';
import DocumentUpload from './DocumentUpload';

const QuotationForm = ({ selectedRfq, onClose, onQuotationSent, quotationLoading }) => {
  const [quotationData, setQuotationData] = useState({
    products: selectedRfq.products.map(product => ({
      id: product.product_id,
      product_id: product.product_id,
      mainProductId: product.mainProductId || product.product_id, // Fallback for existing products
      subProductId: product.subProductId || null,
      sku: product.sku,
      title: product.title || '', // Add title if available
      quantity: product.quantity,
      ppu: 0,
      discount: 0,
      totalAmount: 0,
      isNewlyAdded: false,
      type: product.type || 'main' // Default to 'main' if not specified
    })),
    document: null,
    documentName: '',
    expected_shipping_date: '',
    status: 'pending'
  });

  const updateProductPrice = (index, field, value) => {
    const updatedProducts = [...quotationData.products];
    updatedProducts[index][field] = parseFloat(value) || 0;
    
    // Calculate total amount
    const quantity = updatedProducts[index].quantity;
    const ppu = updatedProducts[index].ppu;
    const discount = updatedProducts[index].discount;
    updatedProducts[index].totalAmount = (quantity * ppu) - discount;
    
    setQuotationData(prev => ({ ...prev, products: updatedProducts }));
  };

  const handleAddProduct = (newProduct) => {
    setQuotationData(prev => ({
      ...prev,
      products: [...prev.products, newProduct]
    }));
  };

  const handleRemoveProduct = (index) => {
    setQuotationData(prev => ({
      ...prev,
      products: prev.products.filter((_, i) => i !== index)
    }));
  };

  const calculateGrandTotal = () => {
    return quotationData.products.reduce((sum, product) => sum + product.totalAmount, 0);
  };

  const handleSendQuotation = () => {
    
    const normalizedProducts = quotationData.products.map(product => ({
      // Use product_id if available, otherwise use id
      id: product.product_id || product.id,
      sku: product.sku,
      quantity: product.quantity,
      ppu: product.ppu,
      discount: product.discount,
      totalAmount: product.totalAmount,
    }));
    
    onQuotationSent(
      selectedRfq._id,
      normalizedProducts,
      quotationData.expected_shipping_date,
      quotationData.document
    );
  };

  const handleDocumentChange = (document, documentName) => {
    setQuotationData(prev => ({
      ...prev,
      document,
      documentName
    }));
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Create Quotation</h2>
            <p className="text-gray-600 mt-1">RFQ ID: {selectedRfq?.req_id}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XCircle className="h-6 w-6" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Products Section */}
        <ProductPricing
          products={quotationData.products}
          onUpdateProductPrice={updateProductPrice}
          onAddProduct={handleAddProduct}
          onRemoveProduct={handleRemoveProduct}
          grandTotal={calculateGrandTotal()}
        />

        {/* Additional Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expected Shipping Date
            </label>
            <input
              type="date"
              value={quotationData.expected_shipping_date}
              onChange={(e) => setQuotationData(prev => ({
                ...prev,
                expected_shipping_date: e.target.value
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <DocumentUpload
            document={quotationData.document}
            documentName={quotationData.documentName}
            onDocumentChange={handleDocumentChange}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSendQuotation}
            disabled={quotationLoading || quotationData.products.length === 0}
            className="flex items-center px-6 py-2 text-sm font-medium text-white bg-green-600 border border-green-600 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {quotationLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Send className="h-4 w-4 mr-2" />
            )}
            Send Quotation
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuotationForm;