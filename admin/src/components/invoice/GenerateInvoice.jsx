
"use client"
import React, { useState, useEffect } from "react";
import { Upload, FileText, Trash2, Plus, ChevronDown, Calendar, Save, Download, Send, CreditCard, DollarSign, Building, User, Package, ShoppingCart,} from "lucide-react";

export default function InvoiceGenerator() {
  // Invoice Type (B2B or B2C)
  const [invoiceType, setInvoiceType] = useState("");
  
  // Billing Details
  const [billingDetails, setBillingDetails] = useState({
    name: "",
    email: "",
    address: "",
    phone: "",
    gstin: "", // For B2B only
    companyName: "", // For B2B only
  });
  
  // Invoice Details
  const [invoiceDetails, setInvoiceDetails] = useState({
    invoiceNumber: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
    invoiceDate: new Date().toISOString().substr(0, 10),
    dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().substr(0, 10),
    paymentTerms: "Net 15",
    currency: "INR",
    notes: "",
    taxRate: 18, // Default GST in India
  });
  
  // Products in the invoice
  const [products, setProducts] = useState([
    {
      id: Date.now(),
      name: "",
      description: "",
      quantity: 1,
      price: 0,
      discount: 0,
      tax: 18,
      total: 0
    }
  ]);
  
  // RFQ File for B2B
  const [rfqFile, setRfqFile] = useState(null);
  
  // Totals
  const [totals, setTotals] = useState({
    subtotal: 0,
    taxTotal: 0,
    discountTotal: 0,
    grandTotal: 0
  });
  
  // Animation states
  const [isTypeSelected, setIsTypeSelected] = useState(false);
  const [showAnimation, setShowAnimation] = useState(false);
  
  // Calculate totals whenever products change
  useEffect(() => {
    calculateTotals();
  }, [products]);
  
  // Calculate all totals
  const calculateTotals = () => {
    let subtotal = 0;
    let taxTotal = 0;
    let discountTotal = 0;
    
    products.forEach(product => {
      const lineTotal = product.quantity * product.price;
      const lineDiscount = (lineTotal * product.discount) / 100;
      const lineTax = ((lineTotal - lineDiscount) * product.tax) / 100;
      
      subtotal += lineTotal;
      discountTotal += lineDiscount;
      taxTotal += lineTax;
      
      // Update product total
      product.total = lineTotal - lineDiscount + lineTax;
    });
    
    setTotals({
      subtotal,
      taxTotal,
      discountTotal,
      grandTotal: subtotal - discountTotal + taxTotal
    });
  };
  
  // Handle invoice type selection
  const handleTypeSelection = (type) => {
    setInvoiceType(type);
    setIsTypeSelected(true);
    
    // Reset fields when changing type
    if (type === "B2C") {
      setBillingDetails({
        name: "",
        email: "",
        address: "",
        phone: "",
        gstin: "",
        companyName: ""
      });
      setRfqFile(null);
    }
    
    // Animation
    setShowAnimation(true);
    setTimeout(() => {
      setShowAnimation(false);
    }, 1000);
  };
  
  // Handle RFQ file upload for B2B
  const handleRfqUpload = (e) => {
    const file = e.target.files[0];
    setRfqFile(file);
    
    // Simulate parsing the RFQ file and auto-filling products
    if (file) {
      setTimeout(() => {
        // Mock data - in a real app, this would parse the uploaded file
        const parsedProducts = [
          {
            id: Date.now(),
            name: "Enterprise Server Solution",
            description: "High-performance rack servers with 3-year warranty",
            quantity: 5,
            price: 125000,
            discount: 10,
            tax: 18,
            total: 0
          },
          {
            id: Date.now() + 1,
            name: "Networking Equipment Bundle",
            description: "Enterprise-grade routers and switches",
            quantity: 10,
            price: 45000,
            discount: 5,
            tax: 18,
            total: 0
          },
          {
            id: Date.now() + 2,
            name: "Software Licenses",
            description: "Annual subscription for enterprise software suite",
            quantity: 100,
            price: 12000,
            discount: 15,
            tax: 18,
            total: 0
          }
        ];
        
        setProducts(parsedProducts);
        
        // Also set company details
        setBillingDetails({
          ...billingDetails,
          companyName: "TechCorp Solutions Ltd.",
          gstin: "22AAAAA0000A1Z5",
          address: "123 Business Park, Corporate Street, Mumbai 400001",
          email: "accounts@techcorp.com",
          phone: "+91 9876543210"
        });
      }, 1000);
    }
  };
  
  // Add a new product row
  const addProduct = () => {
    setProducts([
      ...products,
      {
        id: Date.now(),
        name: "",
        description: "",
        quantity: 1,
        price: 0,
        discount: 0,
        tax: 18,
        total: 0
      }
    ]);
  };
  
  // Remove a product row
  const removeProduct = (id) => {
    if (products.length > 1) {
      setProducts(products.filter(product => product.id !== id));
    }
  };
  
  // Update product data
  const updateProduct = (id, field, value) => {
    setProducts(
      products.map(product => {
        if (product.id === id) {
          return { ...product, [field]: value };
        }
        return product;
      })
    );
  };
  
  // Handle billing details changes
  const handleBillingChange = (field, value) => {
    setBillingDetails({
      ...billingDetails,
      [field]: value
    });
  };
  
  // Handle invoice details changes
  const handleInvoiceDetailChange = (field, value) => {
    setInvoiceDetails({
      ...invoiceDetails,
      [field]: value
    });
  };
  
  // Generate invoice (mock function)
  const generateInvoice = () => {
    // In a real app, this would generate and download the invoice
    alert("Invoice generated successfully!");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Invoice Generator</h1>
        <p className="text-gray-600">Create professional invoices in seconds</p>
      </div>
      
      {/* Step 1: Select Invoice Type */}
      <div className={`transition-all duration-500 ${isTypeSelected ? 'mb-8' : 'mb-16'}`}>
        <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
          <span className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3">1</span>
          Select Invoice Type
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div 
            className={`border-2 rounded-xl p-6 cursor-pointer transition-all 
              ${invoiceType === 'B2B' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'}`}
            onClick={() => handleTypeSelection('B2B')}
          >
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-lg">
                <Building size={32} className="text-blue-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Business to Business (B2B)</h3>
                <p className="text-gray-600">For corporate clients with GSTIN</p>
              </div>
            </div>
          </div>
          
          <div 
            className={`border-2 rounded-xl p-6 cursor-pointer transition-all 
              ${invoiceType === 'B2C' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300 hover:bg-purple-50'}`}
            onClick={() => handleTypeSelection('B2C')}
          >
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-lg">
                <User size={32} className="text-purple-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Business to Consumer (B2C)</h3>
                <p className="text-gray-600">For individual customers</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {isTypeSelected && (
        <div className={`transition-all duration-500 ease-out transform ${showAnimation ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'}`}>
          {/* Step 2: Upload RFQ for B2B or Enter Details */}
          {invoiceType === 'B2B' && (
            <div className="mb-10">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <span className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3">2</span>
                Upload RFQ File (Optional)
              </h2>
              
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
                <div className="max-w-md mx-auto">
                  <div className="flex justify-center mb-4">
                    <div className="bg-blue-100 p-3 rounded-full">
                      <Upload size={28} className="text-blue-600" />
                    </div>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Upload RFQ File</h3>
                  <p className="text-gray-600 mb-6">Upload your Request for Quotation file to automatically fill product details</p>
                  
                  <label className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg cursor-pointer transition inline-block">
                    <span className="flex items-center">
                      <FileText size={18} className="mr-2" />
                      Choose File
                    </span>
                    <input 
                      type="file" 
                      className="hidden" 
                      onChange={handleRfqUpload}
                      accept=".xlsx,.xls,.csv,.pdf"
                    />
                  </label>
                  
                  {rfqFile && (
                    <div className="mt-4 p-3 bg-gray-100 rounded-lg flex items-center">
                      <FileText size={18} className="text-gray-500 mr-2" />
                      <span className="text-gray-700 text-sm truncate flex-grow">{rfqFile.name}</span>
                      <button 
                        className="text-red-500 hover:text-red-700 transition"
                        onClick={() => setRfqFile(null)}
                      >
                        <X size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          <div className="">
            {/*Step 3:  Billing Information */}
            <div className="lg:col-span-1">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <span className={`${invoiceType === 'B2B' ? 'bg-blue-600' : 'bg-purple-600'} text-white rounded-full w-8 h-8 flex items-center justify-center mr-3`}>
                  {invoiceType === 'B2B' ? '3' : '2'}
                </span>
                Billing Information
              </h2>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                {invoiceType === 'B2B' && (
                  <>
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-medium mb-2">
                        Company Name
                      </label>
                      <input
                        type="text"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                        placeholder="Enter company name"
                        value={billingDetails.companyName}
                        onChange={(e) => handleBillingChange('companyName', e.target.value)}
                      />
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-medium mb-2">
                        GSTIN
                      </label>
                      <input
                        type="text"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                        placeholder="Enter GSTIN"
                        value={billingDetails.gstin}
                        onChange={(e) => handleBillingChange('gstin', e.target.value)}
                      />
                    </div>
                  </>
                )}
                
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    {invoiceType === 'B2B' ? 'Contact Person' : 'Customer Name'}
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder={`Enter ${invoiceType === 'B2B' ? 'contact person' : 'customer'} name`}
                    value={billingDetails.name}
                    onChange={(e) => handleBillingChange('name', e.target.value)}
                  />
                </div>
                
                <div className="flex gap-4 w-full">
                     <div className="mb-4 w-full">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder="Enter email address"
                    value={billingDetails.email}
                    onChange={(e) => handleBillingChange('email', e.target.value)}
                  />
                </div>
                
                <div className="mb-4 w-full">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder="Enter phone number"
                    value={billingDetails.phone}
                    onChange={(e) => handleBillingChange('phone', e.target.value)}
                  />
                </div>
                </div>
               
                
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Billing Address
                  </label>
                  <textarea
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder="Enter complete address"
                    rows="3"
                    value={billingDetails.address}
                    onChange={(e) => handleBillingChange('address', e.target.value)}
                  ></textarea>
                </div>
              </div>
              
              {/* Invoice Details */}
              <h2 className="text-xl font-semibold text-gray-800 mt-8 mb-4 flex items-center">
                <span className={`${invoiceType === 'B2B' ? 'bg-blue-600' : 'bg-purple-600'} text-white rounded-full w-8 h-8 flex items-center justify-center mr-3`}>
                  {invoiceType === 'B2B' ? '4' : '3'}
                </span>
                Invoice Details
              </h2>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Invoice Number
                    </label>
                    <input
                      type="text"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                      value={invoiceDetails.invoiceNumber}
                      onChange={(e) => handleInvoiceDetailChange('invoiceNumber', e.target.value)}
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Currency
                    </label>
                    <select
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition appearance-none bg-white"
                      value={invoiceDetails.currency}
                      onChange={(e) => handleInvoiceDetailChange('currency', e.target.value)}
                    >
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Invoice Date
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                        value={invoiceDetails.invoiceDate}
                        onChange={(e) => handleInvoiceDetailChange('invoiceDate', e.target.value)}
                      />
                      <Calendar className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={20} />
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Due Date
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                        value={invoiceDetails.dueDate}
                        onChange={(e) => handleInvoiceDetailChange('dueDate', e.target.value)}
                      />
                      <Calendar className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={20} />
                    </div>
                  </div>
                </div>
                
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Payment Terms
                  </label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition appearance-none bg-white"
                    value={invoiceDetails.paymentTerms}
                    onChange={(e) => handleInvoiceDetailChange('paymentTerms', e.target.value)}
                  >
                    <option value="Due on Receipt">Due on Receipt</option>
                    <option value="Net 15">Net 15</option>
                    <option value="Net 30">Net 30</option>
                    <option value="Net 45">Net 45</option>
                    <option value="Net 60">Net 60</option>
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Tax Rate (%)
                  </label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition appearance-none bg-white"
                    value={invoiceDetails.taxRate}
                    onChange={(e) => handleInvoiceDetailChange('taxRate', parseInt(e.target.value))}
                  >
                    <option value="0">0% - No Tax</option>
                    <option value="5">5% - GST</option>
                    <option value="12">12% - GST</option>
                    <option value="18">18% - GST</option>
                    <option value="28">28% - GST</option>
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    placeholder="Enter additional notes or payment instructions"
                    rows="3"
                    value={invoiceDetails.notes}
                    onChange={(e) => handleInvoiceDetailChange('notes', e.target.value)}
                  ></textarea>
                </div>
              </div>
            </div>
            
            {/* Step 4: Product List */}
            <div className="lg:col-span-2">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 mt-6 flex items-center">
                <span className={`${invoiceType === 'B2B' ? 'bg-blue-600' : 'bg-purple-600'} text-white rounded-full w-8 h-8 flex items-center justify-center mr-3`}>
                  {invoiceType === 'B2B' ? '5' : '4'}
                </span>
                Product Details
              </h2>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left pb-3 font-bold text-gray-600">Item</th>
                      <th className="text-left pb-3 font-bold text-gray-600 hidden md:table-cell">Description</th>
                      <th className="text-right pb-3 font-bold text-gray-600">Qty</th>
                      <th className="text-right pb-3 font-bold text-gray-600">Price</th>
                      <th className="text-right pb-3 font-bold text-gray-600 hidden sm:table-cell">Discount</th>
                      <th className="text-right pb-3 font-bold text-gray-600 hidden md:table-cell">Tax</th>
                      <th className="text-right pb-3 font-bold text-gray-600">Total</th>
                      <th className="text-right pb-3 font-bold text-gray-600 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product, index) => (
                      <tr key={product.id} className="border-b border-gray-100">
                        <td className="py-3">
                          <input
                            type="text"
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            placeholder="Product name"
                            value={product.name}
                            onChange={(e) => updateProduct(product.id, 'name', e.target.value)}
                          />
                          <div className="md:hidden mt-2">
                            <textarea
                              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                              placeholder="Description"
                              rows="2"
                              value={product.description}
                              onChange={(e) => updateProduct(product.id, 'description', e.target.value)}
                            ></textarea>
                          </div>
                        </td>
                        <td className="py-3 hidden md:table-cell">
                          <textarea
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            placeholder="Description"
                            rows="2"
                            value={product.description}
                            onChange={(e) => updateProduct(product.id, 'description', e.target.value)}
                          ></textarea>
                        </td>
                        <td className="py-3">
                          <input
                            type="number"
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-right"
                            min="1"
                            value={product.quantity}
                            onChange={(e) => updateProduct(product.id, 'quantity', parseInt(e.target.value) || 0)}
                          />
                        </td>
                        <td className="py-3">
                          <input
                            type="number"
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-right"
                            min="0"
                            step="0.01"
                            value={product.price}
                            onChange={(e) => updateProduct(product.id, 'price', parseFloat(e.target.value) || 0)}
                          />
                        </td>
                        <td className="py-3 hidden sm:table-cell">
                          <div className="relative">
                            <input
                              type="number"
                              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-right"
                              min="0"
                              max="100"
                              step="0.1"
                              value={product.discount}
                              onChange={(e) => updateProduct(product.id, 'discount', parseFloat(e.target.value) || 0)}
                            />
                            <span className="absolute right-3 top-2 text-gray-500">%</span>
                          </div>
                        </td>
                        <td className="py-3 hidden md:table-cell">
                          <div className="relative">
                            <input
                              type="number"
                              className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-right"
                              min="0"
                              max="100"
                              value={product.tax}
                              onChange={(e) => updateProduct(product.id, 'tax', parseFloat(e.target.value) || 0)}
                            />
                            <span className="absolute right-3 top-2 text-gray-500">%</span>
                          </div>
                        </td>
                        <td className="py-3 text-right font-medium">
                          {invoiceDetails.currency === 'INR' ? '₹' : 
                           invoiceDetails.currency === 'USD' ? '$' : 
                           invoiceDetails.currency === 'EUR' ? '€' : '£'}
                          {product.total.toFixed(2)}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            className="text-red-500 hover:text-red-700 transition"
                            onClick={() => removeProduct(product.id)}
                            disabled={products.length === 1}
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                <button
                  className="mt-4 flex items-center text-blue-600 hover:text-blue-800 transition font-medium"
                  onClick={addProduct}
                >
                  <Plus size={18} className="mr-1" />
                  Add Product
                </button>
                
                {/* Invoice Summary */}
                {/* Invoice Summary */}
                <div className="mt-8 border-t border-gray-200 pt-6">
                  <div className="flex justify-end">
                    <div className="w-full md:w-1/2 lg:w-1/3">
                      <div className="flex justify-between py-2">
                        <span className="text-gray-600">Subtotal:</span>
                        <span className="font-medium">
                          {invoiceDetails.currency === 'INR' ? '₹' : 
                           invoiceDetails.currency === 'USD' ? '$' : 
                           invoiceDetails.currency === 'EUR' ? '€' : '£'}
                          {totals.subtotal.toFixed(2)}
                        </span>
                      </div>
                      
                      <div className="flex justify-between py-2">
                        <span className="text-gray-600">Discount:</span>
                        <span className="font-medium text-red-600">
                          -{invoiceDetails.currency === 'INR' ? '₹' : 
                           invoiceDetails.currency === 'USD' ? '$' : 
                           invoiceDetails.currency === 'EUR' ? '€' : '£'}
                          {totals.discountTotal.toFixed(2)}
                        </span>
                      </div>
                      
                      <div className="flex justify-between py-2">
                        <span className="text-gray-600">Tax ({invoiceDetails.taxRate}%):</span>
                        <span className="font-medium">
                          {invoiceDetails.currency === 'INR' ? '₹' : 
                           invoiceDetails.currency === 'USD' ? '$' : 
                           invoiceDetails.currency === 'EUR' ? '€' : '£'}
                          {totals.taxTotal.toFixed(2)}
                        </span>
                      </div>
                      
                      <div className="flex justify-between py-3 border-t border-gray-200 text-lg font-bold">
                        <span>Total:</span>
                        <span className="text-blue-700">
                          {invoiceDetails.currency === 'INR' ? '₹' : 
                           invoiceDetails.currency === 'USD' ? '$' : 
                           invoiceDetails.currency === 'EUR' ? '€' : '£'}
                          {totals.grandTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Generate Invoice */}
              <div className="mt-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                  <span className={`${invoiceType === 'B2B' ? 'bg-blue-600' : 'bg-purple-600'} text-white rounded-full w-8 h-8 flex items-center justify-center mr-3`}>
                    {invoiceType === 'B2B' ? '6' : '5'}
                  </span>
                  Generate Invoice
                </h2>
                
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Payment Methods</h3>
                    <p className="text-gray-600 mb-4">Select the payment methods you want to display on your invoice</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex items-center">
                        <input 
                          id="payment-upi" 
                          type="checkbox" 
                          className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                          defaultChecked 
                        />
                        <label htmlFor="payment-upi" className="ml-2 text-gray-700">UPI</label>
                      </div>
                      
                      <div className="flex items-center">
                        <input 
                          id="payment-bank" 
                          type="checkbox" 
                          className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                          defaultChecked 
                        />
                        <label htmlFor="payment-bank" className="ml-2 text-gray-700">Bank Transfer</label>
                      </div>
                      
                      <div className="flex items-center">
                        <input 
                          id="payment-card" 
                          type="checkbox" 
                          className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                          defaultChecked 
                        />
                        <label htmlFor="payment-card" className="ml-2 text-gray-700">Credit/Debit Card</label>
                      </div>
                      
                      <div className="flex items-center">
                        <input 
                          id="payment-cash" 
                          type="checkbox" 
                          className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500" 
                        />
                        <label htmlFor="payment-cash" className="ml-2 text-gray-700">Cash</label>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Invoice Format</h3>
                    <p className="text-gray-600 mb-4">Choose the format you want to download your invoice in</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="relative">
                        <input 
                          type="radio" 
                          name="format" 
                          id="format-pdf" 
                          className="sr-only peer" 
                          defaultChecked 
                        />
                        <label 
                          htmlFor="format-pdf" 
                          className="flex p-4 cursor-pointer bg-white border border-gray-300 rounded-lg peer-checked:border-blue-600 peer-checked:bg-blue-50 hover:bg-gray-50"
                        >
                          <div className="flex items-center">
                            <div className="w-6 h-6 mr-3 text-blue-600">
                              <FileText size={24} />
                            </div>
                            <div>
                              <span className="font-medium">PDF</span>
                            </div>
                          </div>
                        </label>
                        <div className="absolute hidden w-5 h-5 peer-checked:block top-4 right-4 text-blue-600">
                          <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                        </div>
                      </div>
                      
                      <div className="relative">
                        <input 
                          type="radio" 
                          name="format" 
                          id="format-docx" 
                          className="sr-only peer" 
                        />
                        <label 
                          htmlFor="format-docx" 
                          className="flex p-4 cursor-pointer bg-white border border-gray-300 rounded-lg peer-checked:border-blue-600 peer-checked:bg-blue-50 hover:bg-gray-50"
                        >
                          <div className="flex items-center">
                            <div className="w-6 h-6 mr-3 text-blue-600">
                              <FileText size={24} />
                            </div>
                            <div>
                              <span className="font-medium">DOCX</span>
                            </div>
                          </div>
                        </label>
                        <div className="absolute hidden w-5 h-5 peer-checked:block top-4 right-4 text-blue-600">
                          <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                        </div>
                      </div>
                      
                      <div className="relative">
                        <input 
                          type="radio" 
                          name="format" 
                          id="format-xlsx" 
                          className="sr-only peer" 
                        />
                        <label 
                          htmlFor="format-xlsx" 
                          className="flex p-4 cursor-pointer bg-white border border-gray-300 rounded-lg peer-checked:border-blue-600 peer-checked:bg-blue-50 hover:bg-gray-50"
                        >
                          <div className="flex items-center">
                            <div className="w-6 h-6 mr-3 text-blue-600">
                              <FileText size={24} />
                            </div>
                            <div>
                              <span className="font-medium">XLSX</span>
                            </div>
                          </div>
                        </label>
                        <div className="absolute hidden w-5 h-5 peer-checked:block top-4 right-4 text-blue-600">
                          <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <button
                      className="flex items-center justify-center py-2.5 px-4 border border-blue-600 rounded-lg text-blue-600 font-medium hover:bg-blue-50 transition"
                    >
                      <Save size={20} className="mr-1.5" />
                      Save Draft
                    </button>
                    
                    <button
                      className="flex items-center justify-center py-2.5 px-4 border border-green-600 rounded-lg text-green-600 font-medium hover:bg-green-50 transition"
                    >
                      <Send size={20} className="mr-1.5" />
                      Email Invoice
                    </button>
                    
                    <button
                      className="flex items-center justify-center py-2.5 px-4 bg-blue-600 rounded-lg text-white font-medium hover:bg-blue-700 transition"
                      onClick={generateInvoice}
                    >
                      <Download size={20} className="mr-1.5" />
                      Download Invoice
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      
    </div>
  );
}