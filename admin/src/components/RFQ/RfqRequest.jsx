"use client";
import { useEffect, useState } from "react";
import { 
  ChevronDown, ChevronUp, FileUp, Check, X, ShoppingCart, 
  FileText, Clock, User, Mail, Phone, Building, Calendar, 
  Package, DollarSign, Activity, Search, Filter,
  IndianRupee
} from "lucide-react";
import { getAllRFQs } from "@/services/rfq";

// Mock data remains the same - in a real application this would come from an API
const initialRfqData = [
  {
    id: "RFQ001",
    customerId: "CUST001",
    customerName: "John Smith",
    customerEmail: "john.smith@example.com",
    companyName: "ABC Corporation",
    phoneNumber: "+1 123-456-7890",
    requestDate: "2025-04-28",
    status: "Pending",
    customerAddress: "123 Business Ave, Suite 100, New York, NY 10001",
    products: [
      {
        productId: "PROD001",
        productName: "High-Performance Server waqreset",
        quantity: 5,
        requestDate: "2025-04-28",
        ppu: null,
        totalAmount: null
      },
      {
        productId: "PROD002",
        productName: "Network Switch",
        quantity: 10,
        requestDate: "2025-04-28",
        ppu: null,
        totalAmount: null
      }
    ]
  },
  {
    id: "RFQ002",
    customerId: "CUST002",
    customerName: "Jane Doe",
    customerEmail: "jane.doe@example.com",
    companyName: "XYZ Industries",
    phoneNumber: "+1 987-654-3210",
    requestDate: "2025-04-30",
    status: "Processing",
    customerAddress: "456 Tech Boulevard, San Francisco, CA 94105",
    products: [
      {
        productId: "PROD003",
        productName: "Cloud Storage Solution",
        quantity: 1,
        requestDate: "2025-04-30",
        ppu: 599.99,
        totalAmount: 599.99
      }
    ]
  },
  {
    id: "RFQ003",
    customerId: "CUST003",
    customerName: "Robert Johnson",
    customerEmail: "robert.j@example.com",
    companyName: "Global Enterprises",
    phoneNumber: "+1 555-123-4567",
    requestDate: "2025-05-01",
    status: "Quoted",
    customerAddress: "789 Corporate Drive, Chicago, IL 60601",
    products: [
      {
        productId: "PROD004",
        productName: "Enterprise Security Suite",
        quantity: 3,
        requestDate: "2025-05-01",
        ppu: 1299.99,
        totalAmount: 3899.97
      },
      {
        productId: "PROD005",
        productName: "Data Recovery Service",
        quantity: 2,
        requestDate: "2025-05-01",
        ppu: 799.99,
        totalAmount: 1599.98
      }
    ]
  }
];




export default function RfqManagementPage() {
  const [rfqData, setRfqData] = useState([]);
  const [expandedRfq, setExpandedRfq] = useState(null);
  const [expandedProduct, setExpandedProduct] = useState(null);
  const [quotationFile, setQuotationFile] = useState(null);
  const [shippingDate, setShippingDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Handle view action for RFQ details
  const handleViewRfq = (rfqId) => {
    if (expandedRfq === rfqId) {
      setExpandedRfq(null);
      setExpandedProduct(null);
    } else {
      setExpandedRfq(rfqId);
      setExpandedProduct(null);
    }
  };


  const getallrfq = async () =>{
    try {
      const response = await getAllRFQs();
      if(!response.message){
        return
      }
      setRfqData(response.rfqs)
      
    } catch (error) {
      console.log("error while fetching rfq::",error);
    }
  }

  useEffect(()=>{
    getallrfq();
  },[])

  // Handle view action for product details
  const handleViewProduct = () => {
      setExpandedProduct(!expandedProduct);
      setSelectedStatus("");
      setShippingDate("");
      setQuotationFile(null);
  };

  // Handle price and amount updates
  const handlePriceUpdate = (rfqId, productId, field, value) => {
    const updatedRfqData = rfqData.map(rfq => {
      if (rfq.id === rfqId) {
        const updatedProducts = rfq.products.map(product => {
          if (product.productId === productId) {
            let updatedProduct = { ...product };
            
            if (field === "ppu") {
              const ppu = parseFloat(value) || 0;
              updatedProduct.ppu = ppu;
              updatedProduct.totalAmount = ppu * product.quantity;
            } else if (field === "totalAmount") {
              const totalAmount = parseFloat(value) || 0;
              updatedProduct.totalAmount = totalAmount;
              updatedProduct.ppu = product.quantity > 0 ? totalAmount / product.quantity : 0;
            }
            
            return updatedProduct;
          }
          return product;
        });
        return { ...rfq, products: updatedProducts };
      }
      return rfq;
    });
    
    setRfqData(updatedRfqData);
  };

  // Handle file upload
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setQuotationFile(e.target.files[0]);
    }
  };

  // Handle form submission
  const handleSubmitRfqForm = (rfqId) => {
    if (!selectedStatus) {
      alert("Please select a status");
      return;
    }

    const updatedRfqData = rfqData.map(rfq => {
      if (rfq.id === rfqId) {
        return { ...rfq, status: selectedStatus };
      }
      return rfq;
    });
    
    setRfqData(updatedRfqData);
    setExpandedProduct(null);
    
    // In a real application, you would send this data to an API
    alert(`Updated RFQ ${rfqId} status to ${selectedStatus}`);
  };



  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Filter RFQs based on search term and status filter
  const filteredRfqData = rfqData.filter(rfq => {
    const matchesSearch = 
      searchTerm === "" || 
      rfq.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rfq.customerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rfq.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rfq.companyName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatusFilter = 
      statusFilter === "" || 
      rfq.status.toLowerCase() === statusFilter.toLowerCase();
    
    return matchesSearch && matchesStatusFilter;
  });

  // Status badge with appropriate colors
  const StatusBadge = ({ status }) => {
    let bgColor = "bg-gray-200 text-gray-800";
    let icon = null;
    
    switch (status.toLowerCase()) {
      case "pending":
        bgColor = "bg-yellow-100 text-yellow-700 border-yellow-300";
        icon = <Clock size={14} className="mr-1" />;
        break;
      case "quoted":
        bgColor = "bg-blue-100 text-blue-700 border-blue-300";
        icon = <FileText size={14} className="mr-1" />;
        break;
      case "processing":
        bgColor = "bg-purple-100 text-purple-700 border-purple-300";
        icon = <Activity size={14} className="mr-1" />;
        break;
      case "shipped":
        bgColor = "bg-teal-100 text-teal-700 border-teal-300";
        icon = <ShoppingCart size={14} className="mr-1" />;
        break;
      case "delivered":
        bgColor = "bg-green-100 text-green-700 border-green-300";
        icon = <Check size={14} className="mr-1" />;
        break;
      case "hold":
        bgColor = "bg-red-100 text-red-700 border-red-300";
        icon = <X size={14} className="mr-1" />;
        break;
    }
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center w-fit border ${bgColor}`}>
        {icon}{status}
      </span>
    );
  };

 

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div className="mb-4 md:mb-0">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">RFQ Management</h1>
            <p className="text-gray-600 mt-1">Manage and process customer requests for quotation</p>
          </div>
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-lg shadow-md flex items-center">
            <FileText size={18} className="mr-2" />
            <span className="font-medium">Total RFQs: {rfqData.length}</span>
          </div>
        </div>
        
        {/* Search and filter options */}
        <div className="bg-white shadow-md rounded-xl p-4 mb-6 border border-gray-200">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search RFQs by ID, customer name or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="relative md:w-72">
              <Filter size={18} className="absolute left-3 top-2.5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-2 w-full rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 appearance-none"
                style={{ backgroundImage: "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e\")", 
                         backgroundPosition: "right 0.5rem center", 
                         backgroundRepeat: "no-repeat",
                         backgroundSize: "1.5em 1.5em" }}
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="quoted">Quoted</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="hold">Hold</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Desktop view - Main RFQ Table */}
        <div className="hidden md:block bg-white shadow-xl rounded-xl overflow-hidden mb-8 border border-gray-200 ">
          {filteredRfqData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">RFQ ID</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Company</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Req Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRfqData.map((rfq) => (
                    <>
                      <tr 
                        key={rfq.id} 
                        className={`${expandedRfq === rfq.req_id ? "bg-blue-50" : "hover:bg-gray-50"} transition-colors duration-150`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">{rfq.req_id}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 rounded-full flex items-center justify-center mr-3">
                              <User size={16} />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{rfq.customer.name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{rfq.customer.companyname}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{rfq.customer.email}</div>
                          <div className="text-xs text-gray-500">{rfq.customer.phoneNo}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(rfq.createdAt.slice(0, 10))}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={rfq.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <button
                            onClick={() => handleViewRfq(rfq.req_id)}
                            className="flex items-center bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-800 px-3 py-1.rounded-md transition-colors duration-150"
                          >
                            {expandedRfq === rfq.req_id ? (
                              <>Hide Details <ChevronUp size={16} className="ml-1" /></>
                            ) : (
                              <>View Details <ChevronDown size={16} className="ml-1" /></>
                            )}
                          </button>
                        </td>
                      </tr>
                      
                      {/* Expanded details row for desktop */}
                      {expandedRfq === rfq.req_id && (
                        <tr>
                          <td colSpan="7" className="px-6 py-4 bg-blue-50 border-t border-blue-100">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                              {/* Customer Details */}
                              <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                                <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center">
                                  <User size={16} className="mr-2 text-blue-600" />
                                  Customer Details
                                </h3>
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-center text-gray-700">
                                    <User size={14} className="mr-2 text-gray-500" />
                                    <span className="font-medium w-20">Name:</span>
                                    <span>{rfq.customer.name}</span>
                                  </div>
                                  <div className="flex items-center text-gray-700">
                                    <Mail size={14} className="mr-2 text-gray-500" />
                                    <span className="font-medium w-20">Email:</span>
                                    <span className="truncate">{rfq.customer.email}</span>
                                  </div>
                                  <div className="flex items-center text-gray-700">
                                    <Phone size={14} className="mr-2 text-gray-500" />
                                    <span className="font-medium w-20">Phone:</span>
                                    <span>{rfq.customer.phoneNo}</span>
                                  </div>
                                  <div className="flex items-center text-gray-700">
                                    <Building size={14} className="mr-2 text-gray-500" />
                                    <span className="font-medium w-20">Company:</span>
                                    <span>{rfq.customer.companyname}</span>
                                  </div>
                                  {/* <div className="flex items-start text-gray-700">
                                    <Building size={14} className="mr-2 mt-1 text-gray-500 flex-shrink-0" />
                                    <div>
                                      <span className="font-medium w-20">Address:</span>
                                      <p className="text-gray-600">{rfq.customerAddress}</p>
                                    </div>
                                  </div> */}
                                </div>
                              </div>
                              
                              {/* RFQ Summary */}
                              <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                                <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center">
                                  <FileText size={16} className="mr-2 text-blue-600" />
                                  RFQ Summary
                                </h3>
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-center text-gray-700">
                                    <Calendar size={14} className="mr-2 text-gray-500" />
                                    <span className="font-medium w-24">Request Date:</span>
                                    <span>{formatDate(rfq.createdAt)}</span>
                                  </div>
                                  <div className="flex items-center text-gray-700">
                                    <Package size={14} className="mr-2 text-gray-500" />
                                    <span className="font-medium w-24">Total Products:</span>
                                    <span>{rfq.products.length}</span>
                                  </div>
                                  
                                  <div className="h-0.5 bg-gray-100 my-2"></div>
                                  <div className="flex items-center text-gray-700">
                                    <Activity size={14} className="mr-2 text-gray-500" />
                                    <span className="font-medium w-24">Current Status:</span>
                                    <StatusBadge status={rfq.status} />
                                  </div>
                                </div>
                              </div>
                              </div>
                              {/* RFQ Products */}
                              <div className="bg-white rounded-lg shadow-sm p-4 my-7 border border-gray-200 lg:col-span-1">
                                <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center">
                                  <Package size={16} className="mr-2 text-blue-600" />
                                  Products
                                </h3>
                                <div className="space-y-3">
                                  {rfq.products.map((product) => (
                                    <div key={product.sku} className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                                      <div className="flex justify-between items-start mb-2">
                                        <div>
                                          <span className="text-xs text-blue-600 font-medium">{product.sku}</span>
                                          <h4 className="font-medium text-gray-900">{product.productName}</h4>
                                        </div>
                                        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs">Qty: {product.quantity}</span>
                                      </div>
                                      
                                      <div className="grid grid-cols-2 gap-3 mb-2">
                                        <div>
                                          <label className="text-xs text-gray-500">Price Per Unit</label>
                                          <div className="relative mt-1">
                                            <IndianRupee size={14} className="absolute left-2 top-2 text-gray-500" />
                                            <input
                                              type="number"
                                              step="0.01"
                                              value={product.ppu || ""}
                                              onChange={(e) => handlePriceUpdate(rfq._id, product.productId, "ppu", e.target.value)}
                                              className="pl-7 border border-gray-300 rounded-md p-1.5 w-full text-right focus:ring-blue-500 focus:border-blue-500"
                                              placeholder="0.00"
                                            />
                                          </div>
                                        </div>
                                        <div>
                                          <label className="text-xs text-gray-500">Total Amount</label>
                                          <div className="relative mt-1">
                                            <IndianRupee size={14} className="absolute left-2 top-2 text-gray-500" />
                                            <input
                                              type="number"
                                              step="0.01"
                                              value={product.totalAmount || ""}
                                              onChange={(e) => handlePriceUpdate(rfq.id, product.productId, "totalAmount", e.target.value)}
                                              className="pl-7 border border-gray-300 rounded-md p-1.5 w-full text-right focus:ring-blue-500 focus:border-blue-500"
                                              placeholder="0.00"
                                            />
                                          </div>
                                        </div>
                                      </div>
                                      
                      
                                    </div>
                                  ))}
                                </div>
                                 <button
                                        onClick={() => handleViewProduct()}
                                        className="w-full flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-800 px-3 py-1.5 rounded-md transition-colors duration-150 mt-2"
                                      >
                                        {expandedProduct ? (
                                          <>Hide RFQ Form <ChevronUp size={14} className="ml-1" /></>
                                        ) : (
                                          <>Manage RFQ <ChevronDown size={14} className="ml-1" /></>
                                        )}
                                      </button>
                                      
                                      {/* RFQ Management Form */}
                                      {expandedProduct&& (
                                        <div className="mt-3 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                          <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                                            <FileText size={16} className="mr-2 text-blue-600" />
                                            RFQ Management
                                          </h4>
                                          
                                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                            <div>
                                              <label className="block text-xs font-medium text-gray-700 mb-1">Upload Quotation</label>
                                              <label className="flex items-center px-3 py-2 bg-white text-blue-600 rounded-lg shadow-sm border border-blue-300 cursor-pointer hover:bg-blue-50 transition-colors duration-150 w-full">
                                                <FileUp size={16} className="mr-2" />
                                                <span className="truncate text-sm">{quotationFile ? quotationFile.name : "Choose File"}</span>
                                                <input type="file" className="hidden" onChange={handleFileChange} />
                                              </label>
                                            </div>
                                            
                                            <div>
                                              <label className="block text-xs font-medium text-gray-700 mb-1">Expected Shipping Date</label>
                                              <div className="relative">
                                                <Calendar size={16} className="absolute left-3 top-2 text-gray-500" />
                                                <input
                                                  type="date"
                                                  value={shippingDate}
                                                  onChange={(e) => setShippingDate(e.target.value)}
                                                  className="pl-10 block w-full border border-gray-300 rounded-lg shadow-sm py-1.5 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                                                />
                                              </div>
                                            </div>
                                            
                                            <div>
                                              <label className="block text-xs font-medium text-gray-700 mb-1">RFQ Status</label>
                                              <div className="relative">
                                                <Activity size={16} className="absolute left-3 top-2 text-gray-500" />
                                                <select
                                                  value={selectedStatus}
                                                  onChange={(e) => setSelectedStatus(e.target.value)}
                                                  className="pl-10 block w-full border border-gray-300 rounded-lg shadow-sm py-1.5 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm appearance-none"
                                                  style={{ backgroundImage: "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e\")", 
                                                           backgroundPosition: "right 0.5rem center", 
                                                           backgroundRepeat: "no-repeat",
                                                           backgroundSize: "1.5em 1.5em",
                                                           paddingRight: "2.5rem" }}
                                                >
                                                  <option value="">Select Status</option>
                                                  <option value="Pending">Pending</option>
                                                  <option value="Quoted">Quoted</option>
                                                  <option value="Processing">Processing</option>
                                                  <option value="Shipped">Shipped</option>
                                                  <option value="Delivered">Delivered</option>
                                                  <option value="Hold">Hold</option>
                                                </select>
                                              </div>
                                            </div>
                                          </div>
                                          
                                          <div className="flex justify-end space-x-2 mt-4">
                                            <button
                                              onClick={() => setExpandedProduct(null)}
                                              className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-150"
                                            >
                                              <X size={14} className="mr-1" /> Cancel
                                            </button>
                                            <button
                                              onClick={() => handleSubmitRfqForm(rfq.id)}
                                              className="inline-flex items-center px-3 py-1.5 border border-transparent shadow-sm text-xs font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors duration-150"
                                            >
                                              <Check size={14} className="mr-1" /> Submit
                                            </button>
                                          </div>
                                        </div>
                                      )}
                              </div>
                            
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="text-gray-600">No RFQs match your search criteria.</p>
            </div>
          )}
        </div>
      
      
      </div>
    </div>
  );
}