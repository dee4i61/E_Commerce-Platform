import React, { useState } from 'react';
import { X, Save, Plus, Trash2, DollarSign, ImageIcon, Package } from 'lucide-react';
import { addSubProductToMain } from '@/services/products';
import { toast } from '../Tost/Tost';


const AddVariantModal = ({ 
  isOpen, 
  onClose, 
  productid,
}) => {
  const [variantData, setVariantData] = useState({
    subtitle: '',
    mrp: '',
    saleingPrice: '',
    tax: '', // ✅ Added tax field
    keywords: [], // Changed to array
    keywordInput: '', // New field for input display
    images: []
  });


  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});


  // Handle form field changes
  const handleInputChange = (field, value) => {
    setVariantData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };


  // Handle keywords input change and conversion to array
  const handleKeywordChange = (value) => {
    setVariantData(prev => ({
      ...prev,
      keywordInput: value,
      keywords: value.split(',').map(keyword => keyword.trim()).filter(keyword => keyword !== '')
    }));
  };


  // Remove individual keyword
  const removeKeyword = (indexToRemove) => {
    const updatedKeywords = variantData.keywords.filter((_, index) => index !== indexToRemove);
    setVariantData(prev => ({
      ...prev,
      keywords: updatedKeywords,
      keywordInput: updatedKeywords.join(', ')
    }));
  };


  // Handle image upload
 const handleImageUpload = (e) => {
  const files = Array.from(e.target.files);
  const tolerance = 2;


  files.forEach((file) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.src = objectUrl;


    img.onload = () => {
      const { width, height } = img;


      if (Math.abs(width - height) <= tolerance) {
        setVariantData(prev => ({
          ...prev,
          images: [...prev.images, file]
        }));
      } else {
        toast.error(`Image is not square. Only 1:1 images allowed.`);
      }


      URL.revokeObjectURL(objectUrl);
    };


    img.onerror = () => {
      toast.error(`Failed to load image "${file.name}".`);
      URL.revokeObjectURL(objectUrl);
    };
  });


  // Optionally reset file input if you want users to reselect the same files again
  e.target.value = null;
};



  // Remove image
  const handleRemoveImage = (index) => {
    setVariantData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };


  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!variantData.subtitle.trim()) {
      newErrors.subtitle = 'Variant title is required';
    }
    
    if (!variantData.mrp || parseFloat(variantData.mrp) <= 0) {
      newErrors.mrp = 'Valid MRP is required';
    }
    
    if (!variantData.saleingPrice || parseFloat(variantData.saleingPrice) <= 0) {
      newErrors.saleingPrice = 'Valid selling price is required';
    }
    
    if (variantData.mrp && variantData.saleingPrice && 
        parseFloat(variantData.saleingPrice) > parseFloat(variantData.mrp)) {
      newErrors.saleingPrice = 'Selling price cannot be higher than MRP';
    }


    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (validateForm()) {
      setLoading(true);
      try {
        // Prepare form data for API
        const formData = new FormData();
        
        formData.append('subtitle', variantData.subtitle);
        formData.append('mrp', variantData.mrp);
        formData.append('saleingPrice', variantData.saleingPrice);
        formData.append('tax', variantData.tax); // ✅ Added tax to form data
        
        // Append keywords as JSON string or individual items based on your API requirements
        variantData.keywords.forEach((keyword, index) => {
          formData.append('keywords', keyword);
        });
        
        
        // Append images
        variantData.images.forEach((image, index) => {
          formData.append('images', image);
        });


        const res = await addSubProductToMain(productid, formData);
        console.log('Variant added successfully:', res);
        if (res.message) {
          toast.success(res.message);
          handleClose();
        }
        else{
          toast.error(res.error)
        }
         


        
      } catch (error) {
        console.error('Error saving variant:', error);
        setErrors({ submit: 'Failed to save variant. Please try again.' });
        toast.error("Failed to save variant. Please try again.")
      } finally {
        setLoading(false);
      }
    }
  };


  // Reset form when modal closes
  const handleClose = () => {
    setVariantData({
      subtitle: '',
      mrp: '',
      saleingPrice: '',
      tax: '', // ✅ Added tax to reset
      keywords: [],
      keywordInput: '',
      images: []
    });
    setErrors({});
    onClose();
  };


  if (!isOpen) return null;


  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[60]">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Plus className="w-6 h-6 text-white" />
            <div>
              <h2 className="text-xl font-bold text-white">Add New Variant</h2>
              <p className="text-green-100 text-sm">Create a new product variant</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>


        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto max-h-[70vh]">
          <div className="p-6 space-y-6">
            
            {/* Variant Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Variant Title *
              </label>
              <input
                type="text"
                value={variantData.subtitle}
                onChange={(e) => handleInputChange('subtitle', e.target.value)}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 transition-colors ${
                  errors.subtitle ? 'border-red-300 focus:border-red-500' : 'border-gray-300 focus:border-green-500'
                }`}
                placeholder="e.g., 500ml Bottle, Large Size, etc."
              />
              {errors.subtitle && (
                <p className="text-red-500 text-xs mt-1">{errors.subtitle}</p>
              )}
            </div>


            {/* Images Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Variant Images
              </label>
              
              {/* Image Upload Area */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="variant-image-upload"
                />
                <label htmlFor="variant-image-upload" className="cursor-pointer">
                  <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600 mb-2">
                    <span className="font-medium">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB </p>
                  <p className="text-xs text-gray-500"> Only 1:1 square images allowed.</p>
                </label>
              </div>


              {/* Image Preview */}
              {variantData.images.length > 0 && (
                <div className="mt-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {variantData.images.map((image, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                          <img
                            src={URL.createObjectURL(image)}
                            alt={`Variant image ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        
                        {/* Remove Button */}
                        <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
                            title="Remove image"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {variantData.images.length} image(s) selected
                  </p>
                </div>
              )}
            </div>


            {/* Pricing Section */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  MRP *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={variantData.mrp}
                    onChange={(e) => handleInputChange('mrp', e.target.value)}
                    className={`w-full pl-8 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 transition-colors ${
                      errors.mrp ? 'border-red-300 focus:border-red-500' : 'border-gray-300 focus:border-green-500'
                    }`}
                    placeholder="0.00"
                  />
                </div>
                {errors.mrp && (
                  <p className="text-red-500 text-xs mt-1">{errors.mrp}</p>
                )}
              </div>


              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Selling Price *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={variantData.saleingPrice}
                    onChange={(e) => handleInputChange('saleingPrice', e.target.value)}
                    className={`w-full pl-8 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 transition-colors ${
                      errors.saleingPrice ? 'border-red-300 focus:border-red-500' : 'border-gray-300 focus:border-green-500'
                    }`}
                    placeholder="0.00"
                  />
                </div>
                {errors.saleingPrice && (
                  <p className="text-red-500 text-xs mt-1">{errors.saleingPrice}</p>
                )}
              </div>
            </div>

            {/* ✅ Tax Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tax (%)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={variantData.tax}
                onChange={(e) => handleInputChange('tax', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="e.g., 18"
              />
            </div>


            {/* Discount Display */}
            {variantData.mrp && variantData.saleingPrice && 
             parseFloat(variantData.mrp) > parseFloat(variantData.saleingPrice) && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-sm text-green-700">
                  Discount: ₹{(parseFloat(variantData.mrp) - parseFloat(variantData.saleingPrice)).toFixed(2)} 
                  ({(((parseFloat(variantData.mrp) - parseFloat(variantData.saleingPrice)) / parseFloat(variantData.mrp)) * 100).toFixed(1)}% off)
                </p>
              </div>
            )}


            {/* Keywords */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Keywords
              </label>
              <input
                type="text"
                value={variantData.keywordInput}
                onChange={(e) => handleKeywordChange(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="Enter keywords separated by commas (e.g., organic, premium, bestseller)"
              />
              <p className="text-xs text-gray-500 mt-1">
                Keywords help customers find this variant in search
              </p>
              
              {/* Keywords Preview */}
              {variantData.keywords.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm font-medium text-gray-700 mb-2">Keywords ({variantData.keywords.length})</p>
                  <div className="flex flex-wrap gap-2">
                    {variantData.keywords.map((keyword, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full"
                      >
                        {keyword}
                        <button
                          type="button"
                          onClick={() => removeKeyword(index)}
                          className="hover:bg-green-200 rounded-full p-0.5 transition-colors"
                          title="Remove keyword"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>


          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center space-x-2 px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Adding...' : 'Add Variant'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


export default AddVariantModal;
