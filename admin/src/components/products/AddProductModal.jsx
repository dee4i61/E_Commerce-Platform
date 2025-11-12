import React, { useState, useEffect } from "react";
import { X, Plus, Package, Tag } from "lucide-react";
import { addMainProduct } from "@/services/products";
import { toast } from "../Tost/Tost";
import CategoryManagementModal from "./CategoryManagementModal";
import FrequentlyBoughtTogetherField from "./FrequentlyBoughtTogetherField";

const AddProductModal = ({ isOpen, onClose, categories }) => {
  const [loading, setLoading] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [frequentlyBoughtTogether, setFrequentlyBoughtTogether] = useState([]);

  // Main product state
  const [mainProduct, setMainProduct] = useState({
    title: "",
    description: "",
    ingridiant: "",
    category: "",
    faq: [],
    metaTitle: "",
    metaDescription: "",
    customUrl: "",
  });

  const [errors, setErrors] = useState({});

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen]);

  const resetForm = () => {
    setMainProduct({
      title: "",
      description: "",
      ingridiant: "",
      category: "",
      faq: [],
      metaTitle: "",
      metaDescription: "",
      customUrl: "",
    });
    setErrors({});
  };

  const handleMainProductChange = (field, value) => {
    setMainProduct((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const addFAQ = () => {
    setMainProduct((prev) => ({
      ...prev,
      faq: [...prev.faq, { question: "", answer: "" }],
    }));
  };

  const removeFAQ = (index) => {
    setMainProduct((prev) => ({
      ...prev,
      faq: prev.faq.filter((_, i) => i !== index),
    }));
  };

  const handleFAQChange = (index, field, value) => {
    setMainProduct((prev) => ({
      ...prev,
      faq: prev.faq.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate main product
    if (!mainProduct.title.trim()) newErrors.title = "Title is required";
    if (!mainProduct.description.trim())
      newErrors.description = "Description is required";
    if (!mainProduct.category) newErrors.category = "Category is required";
    if(!mainProduct.metaTitle) newErrors.metaTitle = "Meta Title is required";
    if(!mainProduct.metaDescription) newErrors.metaDescription = "Meta Description is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    const relatedProducts = frequentlyBoughtTogether.map((product) => ({
      mainProductId: product.mainProductId._id,
      subProductId: product.subProductId._id,
    }));

    try {
      const productData = {
        ...mainProduct,
        relatedProducts,
      };

      // Here you would typically call your API to create the product

      const response = await addMainProduct(productData);
      if (response.message) {
        toast.success(response.message, 3000);
        onClose();
        resetForm();
      }
    } catch (error) {
      toast.error(error.message);
      console.error("Error creating product:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50  flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Package className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">
              Add New Product
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="space-y-6 p-6">
            {/* Main Product Section */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-6 flex items-center">
                <Tag className="w-5 h-5 mr-2 text-blue-600" />
                Product Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    value={mainProduct.title}
                    onChange={(e) =>
                      handleMainProductChange("title", e.target.value)
                    }
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.title ? "border-red-300" : "border-gray-300"
                    }`}
                    placeholder="Enter product title"
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>

                  <div className="flex items-center space-x-2">
                    <select
                      value={mainProduct.category}
                      onChange={(e) =>
                        handleMainProductChange("category", e.target.value)
                      }
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.category ? "border-red-300" : "border-gray-300"
                      }`}
                    >
                      <option value="">Select a category</option>
                      {categories
                        ?.filter((cat) => cat._id)
                        .map((category) => (
                          <option key={category._id} value={category._id}>
                            {category.title}
                          </option>
                        ))}
                    </select>
                    {errors.category && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.category}
                      </p>
                    )}
                    {/* Add Category Button */}

                    <button
                      onClick={() => {
                        setIsCategoryModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center h-10 w-10  text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 hover:border-green-300 transition-colors duration-200"
                      title="Add new category"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                    </button>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={mainProduct.description}
                    onChange={(e) =>
                      handleMainProductChange("description", e.target.value)
                    }
                    rows={4}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.description ? "border-red-300" : "border-gray-300"
                    }`}
                    placeholder="Enter product description"
                  />
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.description}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <FrequentlyBoughtTogetherField
                    selectedProducts={frequentlyBoughtTogether}
                    onProductsChange={setFrequentlyBoughtTogether}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ingredients (Optional)
                  </label>
                  <textarea
                    value={mainProduct.ingridiant}
                    onChange={(e) =>
                      handleMainProductChange("ingridiant", e.target.value)
                    }
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter product ingredients (e.g., Whey, Cocoa, Stevia)"
                  />
                </div>

                {/* FAQ Section */}
                <div className="md:col-span-2">
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-gray-700">
                      FAQ (Optional)
                    </label>
                    <button
                      type="button"
                      onClick={addFAQ}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add FAQ
                    </button>
                  </div>

                  {mainProduct.faq.length === 0 ? (
                    <div className="text-gray-500 text-sm italic">
                      No FAQs added yet. Click "Add FAQ" to add questions and
                      answers.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {mainProduct.faq.map((faqItem, index) => (
                        <div
                          key={index}
                          className="bg-white border border-gray-200 rounded-lg p-4"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm font-medium text-gray-700">
                              FAQ {index + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFAQ(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                Question
                              </label>
                              <input
                                type="text"
                                value={faqItem.question}
                                onChange={(e) =>
                                  handleFAQChange(
                                    index,
                                    "question",
                                    e.target.value
                                  )
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                placeholder="Enter question"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">
                                Answer
                              </label>
                              <textarea
                                value={faqItem.answer}
                                onChange={(e) =>
                                  handleFAQChange(
                                    index,
                                    "answer",
                                    e.target.value
                                  )
                                }
                                rows={2}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                placeholder="Enter answer"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="md:col-span-2">
                  {/* Meta Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meta Title
                    </label>
                    <input
                      type="text"
                      value={mainProduct.metaTitle}
                      onChange={(e) =>
                        handleMainProductChange("metaTitle", e.target.value)
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Enter meta title for SEO"
                    />
                  </div>

                  {/* Meta Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Meta Description
                    </label>
                    <textarea
                      value={mainProduct?.metaDescription}
                      onChange={(e) =>
                        handleMainProductChange(
                          "metaDescription",
                          e.target.value
                        )
                      }
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Enter meta description for better SEO"
                    />
                  </div>

                  {/* Custom Slug */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Custom Slug
                    </label>
                    <input
                      type="text"
                      value={mainProduct.customUrl}
                      onChange={(e) =>
                        handleMainProductChange("customUrl", e.target.value)
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      placeholder="Enter custom URL slug (e.g. my-product-name)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center text-sm text-gray-500">
              <Package className="w-4 h-4 mr-2" />
              <span>Fill all required fields to create product</span>
            </div>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center shadow-sm hover:shadow-md"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating Product...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Product
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      <CategoryManagementModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
      />
    </div>
  );
};

export default AddProductModal;
