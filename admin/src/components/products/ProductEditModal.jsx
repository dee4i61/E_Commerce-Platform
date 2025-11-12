import React, { useState, useEffect } from "react";
import {
  X,
  Save,
  Package,
  Plus,
  Trash2,
  Info,
  DollarSign,
  Tag,
  FileText,
  HelpCircle,
  ImageIcon,
  Star,
  Loader2,
  Building2,
  User,
  Check,
  Percent,
  IndianRupee,
} from "lucide-react";
import {
  deleteSubProductImage,
  fetchProductbyId,
  updateMainProductById,
  updateSubProductById,
} from "@/services/products";
import { toast } from "../Tost/Tost";
import AddVariantModal from "./AddVariantModal";
import FrequentlyBoughtTogetherField from "./FrequentlyBoughtTogetherField";

const ProductEditModal = ({ productid, isOpen, onClose, categories = [] }) => {
  const [activeTab, setActiveTab] = useState("main");
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [product, setProduct] = useState(null);
  const [activeStatusLoading, setActiveStatusLoading] = useState(false);

  

  const [showAddVariantModal, setShowAddVariantModal] = useState(false);
  const [frequentlyBoughtTogether, setFrequentlyBoughtTogether] = useState([]);
  const [fetchLoading, setFetchLoading] = useState(false);
  

  const customerTypes = [
    {
      id: "b2b",
      label: "B2B",
      icon: Building2,
    },
    {
      id: "b2c",
      label: "B2C",
      icon: User,
    },
  ];

  // Main product form state
  const [mainProductData, setMainProductData] = useState({
    title: "",
    description: "",
    ingridiant: "",
    category: { _id: "", title: "" },
    faq: [{ question: "", answer: "" }],
    bestSaling: false,
    customerType: [],
    metaDescription: "",
    metaTitle: "",
    customUrl: "",
  });

  const handleCheckboxChange = (type) => {
    setMainProductData((prev) => ({
      ...prev,
      customerType: prev.customerType.includes(type)
        ? prev.customerType.filter((t) => t !== type)
        : [...prev.customerType, type],
    }));
  };

  const fetchProduct = async (id) => {
    setFetchLoading(true);
    try {
      const res = await fetchProductbyId(id);
      console.log("Fetched product data:", res);
      setProduct(res.product);
      setFrequentlyBoughtTogether(res.product.relatedProducts);
    } catch (error) {
      console.error("Error fetching product by ID:", error);
    }finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    setProduct(null);
    if (isOpen && productid) {
      fetchProduct(productid);
    } else {
      setProduct(null);
    }
  }, [isOpen, productid, showAddVariantModal]);

  // Subproduct form state
  const [subProducts, setSubProducts] = useState([]);
  const [selectedSubProduct, setSelectedSubProduct] = useState(null);
  const [id , setId] = useState("");
  
  const [subProductData, setSubProductData] = useState({
    subtitle: "",
    mrp: "",
    saleingPrice: "",
    keywords: "",
    images: [],
    bestSaling: false,
    tax : 0,
  });

  // Initialize form data when product changes
  useEffect(() => {
    if (product && isOpen) {
      setMainProductData({
        title: product.title || "",
        description: product.description || "",
        ingridiant: product.ingridiant || "",
        category: {
          _id: product.category?._id || "",
          title: product.category?.title || "",
        },
        faq:
          product.faq && product.faq.length > 0
            ? product.faq
            : [{ question: "", answer: "" }],
        bestSaling: product.bestSaling || false,
        customerType: product.customerType || [],
        customUrl: product.customUrl || "",
        metaDescription: product.metaDescription || "",
        metaTitle: product.metaTitle || "",
      });
      setId(product._id)

      setSubProducts(product.subproduct || []);

      if (product.subproduct && product.subproduct.length > 0) {
        setSelectedSubProduct(product.subproduct[0]);
        setSubProductData({
          subtitle: product.subproduct[0].subtitle || "",
          mrp: product.subproduct[0].mrp || "",
          saleingPrice: product.subproduct[0].saleingPrice || "",
          keywords: product.subproduct[0].keywords || "",
          bestSaling: product.subproduct[0].bestSaling || false,
          tax: product.subproduct[0].tax || 0,
        });
      } else {
        setSubProductData({
          subtitle: "",
          mrp: "",
          saleingPrice: "",
          keywords: "",
          images: [],
          bestSaling: false,
          tax : 0,
        });
      }
    }
  }, [product, isOpen]);

  // Handle main product form changes
  const handleMainProductChange = (field, value) => {
    setMainProductData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle FAQ changes
  const handleFaqChange = (index, field, value) => {
    const updatedFaq = [...mainProductData.faq];
    updatedFaq[index] = { ...updatedFaq[index], [field]: value };
    setMainProductData((prev) => ({ ...prev, faq: updatedFaq }));
  };

  const addFaq = () => {
    setMainProductData((prev) => ({
      ...prev,
      faq: [...prev.faq, { question: "", answer: "" }],
    }));
  };

  const removeFaq = (index) => {
    if (mainProductData.faq.length > 1) {
      const updatedFaq = mainProductData.faq.filter((_, i) => i !== index);
      setMainProductData((prev) => ({ ...prev, faq: updatedFaq }));
    }
  };

  // Handle subproduct selection
  const handleSubProductSelect = (subProduct) => {
    setSelectedSubProduct(subProduct);
    setSubProductData({
      subtitle: subProduct.subtitle || "",
      mrp: subProduct.mrp || "",
      saleingPrice: subProduct.saleingPrice || "",
      keywords: subProduct.keywords || "",
      tax : subProduct.tax || 0,
    });
  };

  const handleClose = () =>{
    setProduct(null)
    setFrequentlyBoughtTogether([]);
    setSubProducts([])
    setMainProductData({
    title: "",
    description: "",
    ingridiant: "",
    category: { _id: "", title: "" },
    faq: [{ question: "", answer: "" }],
    bestSaling: false,
    customerType: [],
    metaDescription: "",
    metaTitle: "",
    customUrl: "",
    tax : 0,
  })
    setSubProductData({
      subtitle: "",
    mrp: "",
    saleingPrice: "",
    keywords: "",
    images: [],
    bestSaling: false,
    tax : 0,
    })
  onClose();
  } 

  const handleImageUpload = (e) => {
  const files = Array.from(e.target.files);
  const tolerance = 10;

  

  files.forEach((file) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.src = objectUrl;

    img.onload = () => {
      const { width, height } = img;

      if (Math.abs(width - height) <= tolerance) {
        setSubProductData((prev) => ({
          ...prev,
          images: [...(prev.images || []), file],
        }));
      } else {
        toast.error(`Image is not a square (1:1 ratio required).`);
      }

      URL.revokeObjectURL(objectUrl); // Clean up memory
    };

    img.onerror = () => {
      toast.error(`Failed to load "${file.name}".`);
      URL.revokeObjectURL(objectUrl);
    };
  });

  e.target.value = null; // Optional: Reset file input
};


  // Set primary image

  const handleRemoveImage = (index) => {
    setSubProductData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleRemoveUploadedImage = async (public_id) => {
    try {
      setDeleteLoading(true);
      const res = await deleteSubProductImage(
        selectedSubProduct._id,
        public_id
      );
      if (!res.message) {
        toast.error("problem in image delete try again");
        return;
      }
      fetchProduct(productid);
      toast.success(res.message);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleteLoading(false);
    }
  };
 

const handleSubProductChange = (field, value) => {
  // Check if value is a string and contains commas
  const processedValue = typeof value === 'string' && value.includes(',')
    ? value.split(',').map(item => item.trim())  
    : value;  


  setSubProductData((prev) => ({
    ...prev,
    [field]: processedValue,
  }));

};

  // Save main product
  const handleSaveMainProduct = async () => {
    setLoading(true);

    try {
      // Build the updated data manually
      const updatedMainProductData = {
        ...mainProductData,
        ...(Array.isArray(frequentlyBoughtTogether) &&
        frequentlyBoughtTogether.length > 0
          ? {
              relatedProducts: frequentlyBoughtTogether.map((product) => ({
                mainProductId: product.mainProductId._id,
                subProductId: product.subProductId._id,
              })),
            }
          : { relatedProducts: [] }),
      };

      // Update local state (optional — for UI updates)
      setMainProductData(updatedMainProductData);

      // Log and use the correct data
      const res = await updateMainProductById(
        id,
        updatedMainProductData
      );

      if (res.message) {
        toast.success(res.message);
      }
    } catch (error) {
      console.error("Error saving main product:", error);
      toast.error("Error saving main product, try again");
    } finally {
      setLoading(false);
    }
  };

  // Save subproduct
  const handleSaveSubProduct = async () => {
    if (!selectedSubProduct) return;
    if (
  !Array.isArray(subProductData.keywords) || 
  subProductData.keywords.length < 2
) {
  console.log("Keywords:", selectedSubProduct.keywords);
  toast.error("Please enter at least two keywords, separated by commas.");
  return;
}
    

    setLoading(true);
    try {
      // Update local subproduct data
      const updatedSubProducts = subProducts.map((sp) =>
        sp._id === selectedSubProduct._id ? { ...sp, ...subProductData } : sp
      );
      setSubProducts(updatedSubProducts);
     
      const res = await updateSubProductById(
        id,
        selectedSubProduct._id,
        subProductData
      );
      if (res.message) {
        toast.success(res.message);
        fetchProduct(productid);
      }
    } catch (error) {
      console.error("Error saving subproduct:", error);
    } finally {
      setLoading(false);
    }
  };

  // Save subproduct
  const handleActiveSubProduct = async (subid) => {
    setActiveStatusLoading(true);
    try {
      const activeStatus = { isActive: !selectedSubProduct.isActive };
      const res = await updateSubProductById(id, subid, activeStatus);
      if (res.message) {
        toast.success(res.message);
        fetchProduct(productid);
      }
    } catch (error) {
      console.error("Error saving subproduct:", error);
      toast.error("Failed to update product status");
    } finally {
      setActiveStatusLoading(false);
    }
  };

  if (!isOpen) return null;

  if( fetchLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center p-4 z-50">
         <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-[90vh] overflow-hidden">
        <div className="flex items-center justify-center h-full">
          <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
        </div>
         </div>
        
      </div>
    )
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center p-4 z-50">

        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Package className="w-6 h-6 text-white" />
              <div>
                <h2 className="text-xl font-bold text-white">Edit Product</h2>
                <p className="text-blue-100 text-sm">{product?.title}</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="text-white hover:bg-white hover:text-gray-800 cursor-pointer hover:bg-opacity-20 p-2 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab("main")}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === "main"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Info className="w-4 h-4" />
                  <span>Main Product</span>
                </div>
              </button>
              <button
                onClick={() => {
                  setActiveTab("sub");
                  handleSubProductSelect(subProducts[0]);
                }}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === "sub"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Tag className="w-4 h-4" />
                  <span>Variants ({subProducts.length})</span>
                </div>
              </button>
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto max-h-[60vh]">
            {activeTab === "main" && (
              <div className="p-6 space-y-6">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    value={mainProductData.title}
                    onChange={(e) =>
                      handleMainProductChange("title", e.target.value)
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="Enter product title"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={mainProductData.description}
                    onChange={(e) =>
                      handleMainProductChange("description", e.target.value)
                    }
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                    placeholder="Enter product description"
                  />
                </div>

                <div className="md:col-span-2">
                  <FrequentlyBoughtTogetherField
                    selectedProducts={frequentlyBoughtTogether}
                    onProductsChange={setFrequentlyBoughtTogether}
                  />
                </div>

                {/* Ingredients */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ingredients
                  </label>
                  <textarea
                    value={mainProductData.ingridiant}
                    onChange={(e) =>
                      handleMainProductChange("ingridiant", e.target.value)
                    }
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                    placeholder="Enter product ingredients"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    value={mainProductData.category._id}
                    onChange={(e) =>
                      handleMainProductChange("category", e.target.value)
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  >
                    <option value="">{mainProductData.category.title}</option>
                    {categories.map(
                      (category) =>
                        category._id !== mainProductData.category._id && (
                          <option key={category._id} value={category._id}>
                            {category.title}
                          </option>
                        )
                    )}
                  </select>
                </div>
                {/* B2b /B2c Toggle */}
                <div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Who are your customers? *
                    </label>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {customerTypes.map((type) => {
                      const isSelected =
                        mainProductData?.customerType?.includes(type.id);
                      const Icon = type.icon;

                      return (
                        <div
                          key={type.id}
                          onClick={() => handleCheckboxChange(type.id)}
                          className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 group ${
                            isSelected
                              ? "border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 shadow-md"
                              : "border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm hover:bg-blue-50/30"
                          }`}
                        >
                          {/* Selection indicator */}
                          <div
                            className={`absolute top-3 right-3 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                              isSelected
                                ? "border-blue-500 bg-blue-500"
                                : "border-gray-300 bg-white group-hover:border-blue-400"
                            }`}
                          >
                            {isSelected && (
                              <Check className="w-3 h-3 text-white" />
                            )}
                          </div>

                          {/* Content */}
                          <div className="flex items-center space-x-3">
                            <div
                              className={`p-2 rounded-lg transition-colors ${
                                isSelected
                                  ? "bg-blue-500 text-white"
                                  : "bg-gray-100 text-gray-600 group-hover:bg-blue-100 group-hover:text-blue-600"
                              }`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <h3
                                className={`font-semibold transition-colors ${
                                  isSelected ? "text-blue-900" : "text-gray-900"
                                }`}
                              >
                                {type.id === "b2b"
                                  ? "Business to Business"
                                  : "Business to Consumer"}
                              </h3>
                              <p
                                className={`text-sm transition-colors ${
                                  isSelected ? "text-blue-700" : "text-gray-600"
                                }`}
                              >
                                {type.id === "b2b"
                                  ? "Sell to companies & organizations"
                                  : "Sell directly to individual customers"}
                              </p>
                            </div>
                          </div>

                          {/* Hidden input for form submission */}
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleCheckboxChange(type.id)}
                            className="sr-only"
                            name="customerType"
                            value={type.id}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Selection feedback */}
                  {mainProductData?.customerType?.length > 0 && (
                    <div className="flex mt-4 items-center space-x-2 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                      <Check className="w-4 h-4" />
                      <span>
                        Selected:{" "}
                        {mainProductData.customerType.length === 2
                          ? "Both B2B & B2C"
                          : mainProductData.customerType.includes("b2b")
                          ? "B2B only"
                          : "B2C only"}
                      </span>
                    </div>
                  )}
                </div>
                {/* Best selling Status */}
                <label htmlFor="">BestSeller</label>
                <div className="flex items-center gap-2">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mainProductData.bestSaling}
                      onChange={(e) =>
                        handleMainProductChange("bestSaling", e.target.checked)
                      }
                      className="sr-only peer"
                      disabled={loading}
                    />
                    <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-green-500 peer-disabled:opacity-50 peer-disabled:cursor-not-allowed transition-colors"></div>
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow transform peer-checked:translate-x-5 transition-transform"></div>
                  </label>
                  <span className="text-sm">
                    {mainProductData.bestSaling ? "Bestselling" : ""}
                  </span>
                </div>

                {/* FAQ Section */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <label className="block text-sm font-medium text-gray-700">
                      Frequently Asked Questions
                    </label>
                    <button
                      onClick={addFaq}
                      className="flex items-center space-x-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add FAQ</span>
                    </button>
                  </div>
                  <div className="space-y-4">
                    {mainProductData.faq.map((faq, index) => (
                      <div
                        key={index}
                        className="border border-gray-200 rounded-lg p-4"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            <HelpCircle className="w-4 h-4 text-gray-500" />
                            <span className="text-sm font-medium text-gray-700">
                              FAQ {index + 1}
                            </span>
                          </div>
                          {mainProductData.faq.length > 1 && (
                            <button
                              onClick={() => removeFaq(index)}
                              className="text-red-500 hover:bg-red-50 p-1 rounded transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={faq.question}
                            onChange={(e) =>
                              handleFaqChange(index, "question", e.target.value)
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            placeholder="Enter question"
                          />
                          <textarea
                            value={faq.answer}
                            onChange={(e) =>
                              handleFaqChange(index, "answer", e.target.value)
                            }
                            rows={2}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                            placeholder="Enter answer"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>


                <div className="space-y-6 mt-6">
  {/* Meta Title */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      Meta Title
    </label>
    <input
      type="text"
      value={mainProductData.metaTitle}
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
      value={mainProductData?.metaDescription}
      onChange={(e) =>
        handleMainProductChange("metaDescription", e.target.value)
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
      value={mainProductData.customUrl}
      onChange={(e) =>
        handleMainProductChange("customUrl", e.target.value)
      }
      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
      placeholder="Enter custom URL slug (e.g. my-product-name)"
    />
  </div>
</div>


                {/* Save Button */}
                <div className="flex justify-end pt-4 border-t border-gray-200">
                  <button
                    onClick={handleSaveMainProduct}
                    disabled={loading}
                    className="flex items-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>{loading ? "Saving..." : "Save Main Product"}</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === "sub" && (
              <div className="flex h-full">
                {/* Subproduct List */}
                <div className="w-1/3 bg-gray-50 border-r border-gray-200 p-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-4">
                    Product Variants
                  </h3>
                  <div className="space-y-2">
                    {subProducts.map((subProduct) => (
                      <button
                        key={subProduct._id}
                        onClick={() => handleSubProductSelect(subProduct)}
                        className={`w-full text-left p-3 rounded-lg border transition-colors ${
                          selectedSubProduct?._id === subProduct._id
                            ? "bg-blue-50 border-blue-200 text-blue-700"
                            : "bg-white border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        <div className="font-medium text-sm">
                          {subProduct.subtitle}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          ₹{subProduct.saleingPrice} • MRP: ₹{subProduct.mrp}
                        </div>
                      </button>
                    ))}
                    <button
                      className="inline-flex items-center gap-2 mt-5 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors shadow-sm"
                      onClick={() => {
                        setShowAddVariantModal(true);
                      }}
                    >
                      <Plus size={16} />
                      Add Variant
                    </button>
                  </div>
                </div>

                {/* Subproduct Edit Form */}
                {product?.subproduct?.length > 0 && (
                  <div className="flex-1 p-6">
                    {selectedSubProduct ? (
                      <div className="space-y-6">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Edit Variant: {selectedSubProduct.subtitle}
                          </h3>
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() =>
                                handleActiveSubProduct(selectedSubProduct._id)
                              }
                              disabled={activeStatusLoading}
                              className={`group relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-transparent transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-offset-2 disabled:cursor-not-allowed
                                ${
                                  selectedSubProduct.isActive
                                    ? "bg-gradient-to-r from-emerald-500 to-green-500 shadow-lg shadow-green-500/25 focus:ring-green-200"
                                    : "bg-gray-200 hover:bg-gray-300 focus:ring-gray-200"
                                }
                                ${
                                  activeStatusLoading
                                    ? "opacity-75"
                                    : "hover:scale-105"
                                }
                              `}
                            >
                              {/* Background glow effect */}
                              <div
                                className={`absolute inset-0 rounded-full transition-opacity duration-300
                                ${
                                  selectedSubProduct.isActive &&
                                  !activeStatusLoading
                                    ? "bg-gradient-to-r from-emerald-400 to-green-400 opacity-20 blur-md"
                                    : "opacity-0"
                                }
                              `}
                              ></div>

                              {/* Toggle circle */}
                              <div
                                className={`relative flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-md transition-all duration-300 ease-in-out
                                  ${
                                    selectedSubProduct.isActive
                                      ? "translate-x-2.5"
                                      : "-translate-x-2.5"
                                  }
                                  ${
                                    activeStatusLoading
                                      ? ""
                                      : "group-hover:shadow-lg"
                                  }
                                `}
                              >
                                {activeStatusLoading ? (
                                  <div className="h-2.5 w-2.5 animate-spin rounded-full border-[1.5px] border-gray-300 border-t-emerald-500"></div>
                                ) : (
                                  <div
                                    className={`h-2 w-2 rounded-full transition-colors duration-200
                                    ${
                                      selectedSubProduct.isActive
                                        ? "bg-emerald-500"
                                        : "bg-gray-400"
                                    }
                                  `}
                                  ></div>
                                )}
                              </div>
                            </button>

                            {/* Status indicator with icon */}
                            <div className="flex items-center gap-2">
                              <div
                                className={`flex h-2 w-2 rounded-full transition-colors duration-300
                                ${
                                  activeStatusLoading
                                    ? "bg-amber-400 animate-pulse"
                                    : selectedSubProduct.isActive
                                    ? "bg-emerald-500"
                                    : "bg-gray-400"
                                }
                              `}
                              ></div>
                              <span
                                className={`text-sm font-medium transition-colors duration-200
                                ${
                                  activeStatusLoading
                                    ? "text-amber-600"
                                    : selectedSubProduct.isActive
                                    ? "text-emerald-700"
                                    : "text-gray-600"
                                }  
                              `}
                              >
                                {activeStatusLoading
                                  ? "Updating..."
                                  : selectedSubProduct.isActive
                                  ? "Active"
                                  : "Inactive"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Subtitle */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Variant Title *
                          </label>
                          <input
                            type="text"
                            value={subProductData.subtitle}
                            onChange={(e) =>
                              handleSubProductChange("subtitle", e.target.value)
                            }
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            placeholder="Enter variant title"
                          />
                        </div>

                        {/* Images Section */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Variant Images
                          </label>

                          {/*Already Uploaded Image Preview Grid */}
                          {selectedSubProduct.image &&
                            selectedSubProduct.image.length > 0 && (
                              <div className="mt-4">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                  {selectedSubProduct.image.map(
                                    (image, index) => (
                                      <div
                                        key={index}
                                        className="relative group"
                                      >
                                        <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                                          <img
                                            src={
                                              typeof image === "string"
                                                ? image // plain URL string
                                                : image?.url // cloudinary-style object
                                                ? image.url
                                                : URL.createObjectURL(image) // File object
                                            }
                                            alt={`Variant image ${index + 1}`}
                                            className="w-full h-full object-cover"
                                          />
                                        </div>

                                        {/* Image Actions */}
                                        <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center space-x-2">
                                          <button
                                            onClick={() =>
                                              handleRemoveUploadedImage(
                                                image?.public_id
                                              )
                                            }
                                            className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
                                            title="Remove image"
                                          >
                                            {deleteLoading ? (
                                              <Loader2 className="w-4 h-4 text-red-600 animate-spin" />
                                            ) : (
                                              <Trash2 className="w-4 h-4 text-red-600" />
                                            )}
                                          </button>
                                        </div>

                                        {/* Primary Badge */}
                                        {image.isPrimary && (
                                          <div className="absolute top-2 left-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full">
                                            Primary
                                          </div>
                                        )}
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            )}

                          {/* Image Upload Area */}
                          <div className="border-2 mt-4 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                            <input
                              type="file"
                              multiple
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="hidden"
                              id="image-upload"
                            />
                            <label
                              htmlFor="image-upload"
                              className="cursor-pointer"
                            >
                              <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                              <p className="text-gray-600 mb-2">
                                <span className="font-medium">
                                  Click to upload
                                </span>{" "}
                                or drag and drop
                              </p>
                              <p className="text-xs text-gray-500">
                                PNG, JPG, GIF up to 10MB each
                              </p>
                               <p className="text-xs text-gray-500">
                                Only square (1:1 ratio) images are allowed.
                              </p>
                            </label>
                          </div>

                          {/* Image Preview Grid */}
                          {subProductData.images &&
                            subProductData.images.length > 0 && (
                              <div className="mt-4">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                  {subProductData.images.map((image, index) => (
                                    <div key={index} className="relative group">
                                      <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                                        <img
                                          src={
                                            typeof image === "string"
                                              ? image // plain URL string
                                              : image?.url // cloudinary-style object
                                              ? image.url
                                              : URL.createObjectURL(image) // File object
                                          }
                                          alt={`Variant image ${index + 1}`}
                                          className="w-full h-full object-cover"
                                        />
                                      </div>

                                      {/* Image Actions */}
                                      <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center space-x-2">
                                        <button
                                          onClick={() =>
                                            handleRemoveImage(index)
                                          }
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
                                  {subProductData.images.length} image(s)
                                  uploaded.
                                </p>
                              </div>
                            )}
                        </div>

                        {/* Pricing */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              MRP *
                            </label>
                            <div className="relative">
                              <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                              <input
                                type="number"
                                value={subProductData.mrp}
                                onChange={(e) =>
                                  handleSubProductChange("mrp", e.target.value)
                                }
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                placeholder="0.00"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Selling Price *
                            </label>
                            <div className="relative">
                              <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                              <input
                                type="number"
                                value={subProductData.saleingPrice}
                                onChange={(e) =>
                                  handleSubProductChange(
                                    "saleingPrice",
                                    e.target.value
                                  )
                                }
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                placeholder="0.00"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Tax (%) 
                            </label>
                            <div className="relative">
                             <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                              <input
                                type="number"
                                value={subProductData.tax}
                                onChange={(e) =>
                                  handleSubProductChange(
                                    "tax",
                                    e.target.value
                                  )
                                }
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                placeholder="0.00"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Keywords */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Keywords
                          </label>
                          <input
                            type="text"
                            value={subProductData.keywords}
                            onChange={(e) =>
                              handleSubProductChange("keywords", e.target.value)
                            }
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            placeholder="Enter keywords separated by commas"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Use keywords to help customers find this variant
                          </p>
                        </div>

                        {/* Save Button */}
                        <div className="flex justify-end pt-4 border-t border-gray-200">
                          <button
                            onClick={handleSaveSubProduct}
                            disabled={loading}
                            className="flex items-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors"
                          >
                            <Save className="w-4 h-4" />
                            <span>
                              {loading ? "Saving..." : "Save Variant"}
                            </span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                          <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Select a Variant
                          </h3>
                          <p className="text-gray-500">
                            Choose a variant from the list to edit its details
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <AddVariantModal
        isOpen={showAddVariantModal}
        onClose={() => setShowAddVariantModal(false)}
        productid={product?._id}
      />
    </>
  );
};

export default ProductEditModal;
