'use client'

import React, { useEffect, useState } from 'react';
import { addQuotation, adminRespondToRFQ, getAllRFQs } from '@/services/rfq';
import RFQFilters from './RFQFilters';
import RFQList from './RFQList';
import QuotationForm from './QuotationForm';
import { TextQuote } from 'lucide-react';
import { toast } from '../Tost/Tost';
import RFQDetailsModal from './RFQDetailsModal';

const RFQManagement = () => {
  const [rfqs, setRfqs] = useState([]);
  const [filteredRfqs, setFilteredRfqs] = useState([]);
  const [selectedRfq, setSelectedRfq] = useState(null);
  const [showQuotationForm, setShowQuotationForm] = useState(false);
  const [loading , setLoading] = useState(false)
  const [acceptLoading , setAcceptLoading] = useState(false);
  const [rejectLoading, setRejectLoading] = useState(false);
  const [quotationLoading , setQuotationLoading] = useState(false);
  const [isQuatationOpen ,setIsQuatationOpen] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    dateRange: 'all',
    sortBy: 'newest'
  });

  const getallrfq = async () => {
    setLoading(true)
    try {
      const response = await getAllRFQs();
      if (!response.message) {
        return;
      }
      console.log("REFQQQ::",response.rfqs)
      setRfqs(response.rfqs);
      setFilteredRfqs(response.rfqs);
    } catch (error) {
      console.log("error while fetching rfq::", error);
    }finally{
        setLoading(false)
    }
  };

  useEffect(() => {
    getallrfq();
  }, []);

  // Filter and search logic
  useEffect(() => {
    let filtered = [...rfqs];

    // Search filter
    if (filters.search) {
      filtered = filtered.filter(rfq =>
        rfq.req_id.toLowerCase().includes(filters.search.toLowerCase()) ||
        rfq.customer.name?.toLowerCase().includes(filters.search.toLowerCase()) ||
        rfq.customer.email?.toLowerCase().includes(filters.search.toLowerCase()) ||
        rfq.customer.companyname?.toLowerCase().includes(filters.search.toLowerCase()) ||
        rfq.products.some(product => 
          product.sku.toLowerCase().includes(filters.search.toLowerCase())
        )
      );
    }

    // Status filter
    if (filters.status !== 'all') {
      if(filters.status == 'pending'){
          filtered = filtered.filter(rfq => rfq.quotationSent === false);
      }
       if(filters.status == 'submit'){
          filtered = filtered.filter(rfq => rfq.quotationSent ===true );
      }
     
    }

    // Date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const filterDate = new Date();
      
      switch (filters.dateRange) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          filtered = filtered.filter(rfq => new Date(rfq.createdAt) >= filterDate);
          break;
        case 'week':
          filterDate.setDate(now.getDate() - 7);
          filtered = filtered.filter(rfq => new Date(rfq.createdAt) >= filterDate);
          break;
        case 'month':
          filterDate.setMonth(now.getMonth() - 1);
          filtered = filtered.filter(rfq => new Date(rfq.createdAt) >= filterDate);
          break;
        case 'quarter':
          filterDate.setMonth(now.getMonth() - 3);
          filtered = filtered.filter(rfq => new Date(rfq.createdAt) >= filterDate);
          break;
      }
    }

    // Sort
    switch (filters.sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'customer':
        filtered.sort((a, b) => (a.customer.name || '').localeCompare(b.customer.name || ''));
        break;
      case 'status':
        filtered.sort((a, b) => a.status.localeCompare(b.status));
        break;
    }

    setFilteredRfqs(filtered);
  }, [rfqs, filters]);

  const handleAcceptRfq = async(rfq) => {
    setAcceptLoading(true)
    try {
        const response = await adminRespondToRFQ(rfq._id , 'accepted')
        toast.warning(response.message)
        getallrfq()
        setSelectedRfq(rfq);
        setShowQuotationForm(true);
    } catch (error) {
        console.log("error while accepting rfq::",error)
        toast.error(error.message)
    }finally{
      setAcceptLoading(false)
    }  

  };

  const handleCreatequot = (rfq) =>{
        setSelectedRfq(rfq);
        setShowQuotationForm(true);
  }

  const handleRejectRfq = async(rfq) => {
     setRejectLoading(true)
    try {
        const response = await adminRespondToRFQ(rfq._id , 'cancel')
        toast.warning(response.message)
        getallrfq()
    } catch (error) {
        console.log("error while accepting rfq::",error)
        toast.error(error.message)
    }finally{
      setRejectLoading(false)
    }  
  };

  const handleShowRfq = (rfq) =>{
    setSelectedRfq(rfq);
    setIsQuatationOpen(!isQuatationOpen)
  }

  const handleQuotationSent = async( rfqId, products, expectedShippingDate, documentFile ) => {
    console.log("products::",products)
    setQuotationLoading(true)
    try {
      const response = await addQuotation({rfqId , products , expectedShippingDate:expectedShippingDate , documentFile:documentFile})
      console.log(response)
      if(!response.success){
        toast.error(response.message)
        return
      }
      toast.success(response.message)
      setShowQuotationForm(false);
      setSelectedRfq(null);
       getallrfq()
    } catch (error) {
      console.log("error while sending quotation::",error)
      toast.error(error.message)
    }finally{
      setQuotationLoading(false)
    }
    
  };

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
         {/* Header */}
            <div className="bg-white shadow-sm border-b border-gray-200 mb-5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-4">
                    <TextQuote className="w-8 h-8 text-blue-600" />
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                        Rfq Management
                        </h1>
                        <p className="text-sm text-gray-500">
                        Manage B2b Rfqs
                        </p>
                    </div>
                    </div>
                </div>
                </div>
            </div>


            

        {!showQuotationForm ? (
          <>
            <RFQFilters 
              filters={filters}
              onFilterChange={handleFilterChange}
              totalCount={rfqs.length}
              filteredCount={filteredRfqs.length}
            />

            {loading && (
                  <div className="bg-gray-50 min-h-screen flex items-center justify-center">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                      <p className="text-gray-500">Loading RFQ...</p>
                    </div>
                  </div>
                )
            }
            {!loading &&
                 <RFQList 
              rfqs={filteredRfqs}
              onAcceptRfq={handleAcceptRfq}
              onRejectRfq={handleRejectRfq}
              onCreateQuot={handleCreatequot}
              acceptLoading={acceptLoading}
              rejectLoading ={rejectLoading}
              handleShowRfq = {handleShowRfq}
            />
            }
           
          </>
        ) : (
          <QuotationForm 
            selectedRfq={selectedRfq}
            onClose={() => setShowQuotationForm(false)}
            onQuotationSent={handleQuotationSent}
            quotationLoading ={quotationLoading}
          />
        )}
      </div>

      <RFQDetailsModal
  isOpen={isQuatationOpen}
  onClose={() => setIsQuatationOpen(false)}
  rfq={selectedRfq}
/>
    </div>
  );
};

export default RFQManagement;