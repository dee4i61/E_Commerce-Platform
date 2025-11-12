"use client";
import React from 'react';
import { Star, Quote, X, Calendar, User, Save, Plus, Award, Loader2 } from 'lucide-react';

const AddTestimonial = ({
  formData,
  setFormData,
  errors,
  editingId,
  handleSubmit,
  resetForm,
  StarRating,
  onClose,
  loading
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Modal Content */}
        <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 transform transition-all duration-300 animate-in zoom-in-95">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all duration-200"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Header */}
          <div className="px-8 pt-8 pb-6 border-b border-gray-100">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingId ? 'Edit Testimonial' : 'Add New Testimonial'}
                </h2>
                <p className="text-gray-600 mt-1">
                  {editingId ? 'Update the testimonial details below' : 'Create a new testimonial to showcase customer feedback'}
                </p>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Name Field */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-semibold text-gray-700">
                    <div className="p-1.5 bg-blue-50 rounded-lg mr-2">
                      <User className="w-4 h-4 text-blue-600" />
                    </div>
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 ${
                      errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-blue-300'
                    }`}
                    placeholder="Enter customer's full name"
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm flex items-center">
                      <X className="w-4 h-4 mr-1" />
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Designation */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-semibold text-gray-700">
                    <div className="p-1.5 bg-purple-50 rounded-lg mr-2">
                      <Award className="w-4 h-4 text-purple-600" />
                    </div>
                    Job Title / Designation
                  </label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData(prev => ({ ...prev, designation: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 hover:border-purple-300 transition-all duration-200"
                    placeholder="e.g., CEO at Tech Corp, Marketing Director"
                  />
                </div>

                {/* Rating */}
                <div className="space-y-2">
                  <label className="flex items-center text-sm font-semibold text-gray-700">
                    <div className="p-1.5 bg-amber-50 rounded-lg mr-2">
                      <Star className="w-4 h-4 text-amber-600" />
                    </div>
                    Rating *
                  </label>
                  <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                    <StarRating
                      rating={formData.rating}
                      onRatingChange={(rating) => setFormData(prev => ({ ...prev, rating }))}
                      interactive={true}
                    />
                    <p className="text-sm text-amber-700 mt-2">Click on stars to set rating</p>
                  </div>
                  {errors.rating && (
                    <p className="text-red-500 text-sm flex items-center">
                      <X className="w-4 h-4 mr-1" />
                      {errors.rating}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Message */}
                <div className="space-y-2 h-full flex flex-col">
                  <label className="flex items-center text-sm font-semibold text-gray-700">
                    <div className="p-1.5 bg-green-50 rounded-lg mr-2">
                      <Quote className="w-4 h-4 text-green-600" />
                    </div>
                    Testimonial Message *
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    className={`flex-1 w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 resize-none min-h-[280px] ${
                      errors.message ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-green-300'
                    }`}
                    placeholder="Share the customer's detailed feedback and experience..."
                  />
                  {errors.message && (
                    <p className="text-red-500 text-sm flex items-center">
                      <X className="w-4 h-4 mr-1" />
                      {errors.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-6 mt-6 border-t border-gray-100">
              <button
                onClick={handleSubmit}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 px-6 rounded-lg flex items-center justify-center space-x-2 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin"/> : <Save className="w-5 h-5" />}
                <span>{editingId ? 'Update Testimonial' : 'Save Testimonial'}</span>
              </button>
              <button
                onClick={resetForm}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-3 px-6 rounded-lg transition-all duration-200 font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddTestimonial;