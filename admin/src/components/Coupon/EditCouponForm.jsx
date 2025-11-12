'use client';
import { addCoupon, updateCoupon } from '@/services/coupon';
import React, { useEffect, useState } from 'react';
import { toast } from '../Tost/Tost';
import AddCategory from './AddCategory';
import AddProduct from './AddProduct';

const EditCouponForm = ({ isOpen, onClose, data }) => {
    const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
      code: '',
      category : [],
      discountType: 'percentage',
      giftProduct:"",
      discountValue: null,
      min_Purchase_Amount: 0,
      expiry: '',
      maxCouponUse:0,
      isActive: true,
       isPrivate: false,
    maxUsePerUser: 1,
    });


    const handleProductSelection = (id) =>{
  setFormData((prev) => {
     return({
      ...prev,
      giftProduct : id == null ? "" :  id.subproductId
     })
  });
 }


   const handleCategoryChange = (input) => {
  setFormData((prev) => {
    // If input is an empty array, clear all categories
    if (Array.isArray(input) && input.length === 0) {
      return {
        ...prev,
        category: [],
      };
    }

    // Otherwise, toggle a single category ID (input is a string)
    const category = input;
    const isSelected = prev.category.includes(category);
    const newCategories = isSelected
      ? prev.category.filter((cat) => cat !== category)
      : [...prev.category, category];

    return {
      ...prev,
      category: newCategories,
    };
  });
};


  useEffect(()=>{
    if (data) {
      console.log(data)
      setFormData({
        code: data.code || '',
        category : data.category.map(cat => cat._id) || [],
        discountType: data.discountType || 'percentage',
        giftProduct: data?.giftProduct?._id || "",
        discountValue: data.discountValue || '',
        min_Purchase_Amount: data.min_Purchase_Amount || '',
        maxCouponUse:data.maxCouponUse,
        expiry: data.expiry || '',
        isActive: data.isActive !== undefined ? data.isActive : true,
        isPrivate: data.isPrivate !== undefined ? data.isPrivate : true,
        maxUsePerUser: data.maxUsePerUser || "",
      });
    }
  }, [data]);

  const handleSubmit = async() => {
    if (!formData.code || !formData.min_Purchase_Amount || !formData.expiry || !data._id) {
      toast.error('Fill All Required fieldss');
      return;
    }

    try {
        setIsLoading(true);
        const res = await updateCoupon(data._id, formData);
        if (res.message) {
        toast.success(res.message);
        onClose();
        }
        } catch (error) {
            console.error('Error adding coupon:', error);
            toast.error(error.message || 'Failed to add coupon');
        }
        finally {
            setIsLoading(false);
        }
  };


   const handleChange = (e) => {
  const { name, value, type, checked } = e.target;

  setFormData(prev => ({
    ...prev,
    [name]: type === 'checkbox'
      ? checked
      : type === 'number'
        ? Number(value) // Convert string to number
        : value
  }));
};


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Edit Coupon</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Coupon Code
              </label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Enter coupon code"
                required
              />
            </div>

             <div className="md:col-span-2">
                              
                              <AddCategory
                                selectedCategoryIds={formData.category}
                                onSelectionChange={handleCategoryChange}
                                label="Select Product Categories"
                                placeholder="Choose categories for your product..."
                              />
                            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Discount Type
              </label>
              <select
                name="discountType"
                value={formData.discountType}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="percentage">Percentage</option>
                <option value="flat">Flat Amount</option>
                <option value="product">Freebie</option>
              </select>
            </div>

              {formData.discountType !== 'product' && 
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Discount Value
              </label>
              <input
                type="number"
                name="discountValue"
                value={formData.discountValue}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder={formData.discountType === 'percentage' ? 'Enter percentage' : 'Enter amount'}
                required
                min={0}
                max={formData.discountType === 'percentage' ? 100 : undefined}
              />
            </div>
            }


             <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Maximum Coupon Use
              </label>
              <input
                type="number"
                name="maxCouponUse"
                value={formData.maxCouponUse}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Enter Maximum Count of coupon use"
                required
                min="0"
              />
            </div>

            {formData.discountType == 'product' && 
            <AddProduct
              onProductSelect={handleProductSelection}
              product={data.giftProduct}
            />
            }

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Purchase Amount
              </label>
              <input
                type="number"
                name="min_Purchase_Amount"
                value={formData.min_Purchase_Amount}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Enter minimum amount"
                required
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expiry Date
              </label>
              <input
                type="date"
                name="expiry"
                value={formData.expiry ? formData.expiry.split('T')[0] : ''}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                required
              />
            </div>

             {/* Max uses per user */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Use Per User
              </label>
              <input
                type="number"
                name="maxUsePerUser"
                value={formData.maxUsePerUser}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Enter max uses per user"
                required
                min="0"
              />
            </div>

            
            {/* Private coupon toggle */}
            <div className="flex items-center">
              <input
                type="checkbox"
                name="isPrivate"
                checked={formData.isPrivate}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label className="ml-2 text-sm font-medium text-gray-700">
                Private Coupon
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label className="ml-2 text-sm font-medium text-gray-700">
                Active Coupon
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 py-3 px-4 cursor-pointer bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                {isLoading?'Adding...':'Edit Coupon'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditCouponForm;