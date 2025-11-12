'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Building2 } from 'lucide-react';
import { getCompanyProfile, addCompanyProfile, updateCompanyProfile } from '@/services/company';
import { toast } from '../Tost/Tost';
import BranchCard from './BranchCard';
import BranchForm from './BranchForm';
import LoadingSpinner from './LoadingSpinner';

const emptyBranch = {
  companyName: '',
  gstNumber: '',
  email: '',
  phoneNo: '',
  address: {
    street: '',
    city: '',
    state: '',
    country: '',
    pincode: ''
  },
  shipping: {
    minAmount: 0,
    shippingCharge: 0
  }
};

export default function CompanyProfileManager() {
  const [branches, setBranches] = useState([]);
  const [editing, setEditing] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch branches on component mount
  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const response = await getCompanyProfile();
      setBranches(response.data || []);
    } catch (error) {
      toast.error(error.message || 'Failed to fetch company profiles');
    } finally {
      setLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditing({ ...emptyBranch });
    setIsFormOpen(true);
  };

  const handleEdit = (branch) => {
    // Create a clean copy with only editable fields
    const editableBranch = {
      _id: branch._id,
      companyName: branch.companyName,
      gstNumber: branch.gstNumber,
      email: branch.email,
      phoneNo: branch.phoneNo,
      address: { ...branch.address },
      shipping: { ...branch.shipping }
    };
    setEditing(editableBranch);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setEditing(null);
    setIsFormOpen(false);
  };

  const handleSubmit = async (formData) => {
    try {
      setLoading(true);
      
      // Prepare data for API (exclude metadata fields)
      const apiData = {
        companyName: formData.companyName,
        gstNumber: formData.gstNumber,
        email: formData.email,
        phoneNo: formData.phoneNo,
        address: formData.address,
        shipping: formData.shipping
      };
      
      if (editing._id) {
        // Update existing branch
        const response = await updateCompanyProfile(editing._id, apiData);
        setBranches(prev => 
          prev.map(branch => 
            branch._id === editing._id ? response.data : branch
          )
        );
        toast.success('Branch updated successfully!');
      } else {
        // Add new branch
        const response = await addCompanyProfile(apiData);
        setBranches(prev => [...prev, response.data]);
        toast.success('Branch added successfully!');
      }
      
      handleCloseForm();
    } catch (error) {
      console.log("error while udating or adding company branch::",error)
      toast.error(error.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="rounded-lg bg-blue-600 p-2">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Dilbahar's Branch Management
                </h1>
                <p className="text-gray-600">
                  Manage company profiles and branch information
                </p>
              </div>
            </div>
            
            {/* <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddNew}
              disabled={loading}
              className="flex items-center space-x-2 rounded-lg bg-blue-600 px-4 py-2 text-white shadow-lg transition-all hover:bg-blue-700 hover:shadow-xl disabled:opacity-50"
            >
              <Plus className="h-5 w-5" />
              <span>Add New Branch</span>
            </motion.button> */}
          </div>
        </motion.div>

        {/* Loading State */}
        {loading && <LoadingSpinner />}

        {/* Branches Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {branches.map((branch, index) => (
            <motion.div
              key={branch._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <BranchCard
                branch={branch}
                onEdit={handleEdit}
                loading={loading}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Empty State */}
        {!loading && branches.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <Building2 className="h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No Branches Found
            </h3>
            <p className="text-gray-500 mb-6">
              Get started by adding your first company branch
            </p>
            <button
              onClick={handleAddNew}
              className="flex items-center space-x-2 rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
            >
              <Plus className="h-5 w-5" />
              <span>Add First Branch</span>
            </button>
          </motion.div>
        )}

        {/* Form Modal */}
        <BranchForm
          isOpen={isFormOpen}
          branch={editing}
          onClose={handleCloseForm}
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </div>
  );
}
