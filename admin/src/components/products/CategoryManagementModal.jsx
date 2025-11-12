import React, { useState, useEffect, use, useRef } from "react";
import {
  X,
  Plus,
  Edit2,
  Trash2,
  Save,
  Search,
  Tag,
  FolderPlus,
  BadgeMinus,
  BadgePlus,
  Camera,
  ImageIcon,
  Loader2,
} from "lucide-react";
import { fetchAllCategory } from "@/services/products";
import {
  addCategory,
  toggleCategoryActive,
  updateCategory,
} from "@/services/category";
import { toast } from "../Tost/Tost";

const CategoryManagementModal = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editCategoryName, setEditCategoryName] = useState("");
  const [loading, setLoading] = useState(false);
  const [newCategoryImage, setNewCategoryImage] = useState(null);
  const [categories, setCategories] = useState([]);
  const [editCategoryImage, setEditCategoryImage] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  const fetchCategory = async () => {
    try {
      const res = await fetchAllCategory();
      console.log("response", res);
      setCategories(res.categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    fetchCategory();
  }, []);

  // Filter categories based on search term
  const filteredCategories = categories.filter((category) =>
    category.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Reset states when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
      setIsAddingNew(false);
      setEditingId(null);
      setNewCategoryName("");
      setEditCategoryName("");
    }
  }, [isOpen]);

  // Handle adding new category
  const handleAddNew = async () => {
    if (!newCategoryName.trim()) return;

   

    setLoading(true);
    try {
      const res = await addCategory({
        title: newCategoryName.trim(),
        imageFile: newCategoryImage,
      });
       console.log("newCategoryImage", res);
      if (res.message) {
        toast.success(res.message);
      }
      setNewCategoryName("");
      setNewCategoryImage("");
      setIsAddingNew(false);
      fetchCategory();
    } catch (error) {
      console.error("Error adding category:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle editing category
  const handleEdit = async (categoryId) => {
    if (!editCategoryName.trim()) return;
    setEditLoading(true);

    setLoading(true);
    try {
      const res = await updateCategory(
        categoryId,
        {
          title: editCategoryName.trim(),
          isActive: true,
        },
        editCategoryImage
      );
      if (res.message) {
        toast.success(res.message);
      }
      setEditingId(null);
      setEditCategoryName("");
      fetchCategory();
    } catch (error) {
      console.error("Error editing category:", error);
    } finally {
      setLoading(false);
      setEditLoading(false);
    }
  };

  // Handle deleting category
  const handleDelete = async (categoryId) => {
    try {
      const res = await toggleCategoryActive(categoryId);
      if (res.message) {
        toast.success(res.message);
      }
      fetchCategory();
      setLoading(true);
    } catch (error) {
      console.error("Error deleting category:", error);
    } finally {
      setLoading(false);
    }
  };

  const fileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

const handleImageUpload = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const img = new Image();
  const objectUrl = URL.createObjectURL(file);
  img.src = objectUrl;

  img.onload = () => {
    const { width, height } = img;
    const tolerance = 10; // allow 1:1 with slight error


    if (Math.abs(width - height) <= tolerance) {
      setNewCategoryImage(file);
    } else {
      toast.error("Only square (1:1 ratio) images are allowed.");
      event.target.value = null; // Reset the file input
    }

    URL.revokeObjectURL(objectUrl); // Clean up
  };

  img.onerror = () => {
    toast.error("Invalid image file.");
    URL.revokeObjectURL(objectUrl);
  };
};



  // Handle image upload for editing category
 const handleEditImageUpload = (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const img = new Image();
  const objectUrl = URL.createObjectURL(file);
  img.src = objectUrl;

  img.onload = () => {
    const { width, height } = img;
    const tolerance = 2; // Accept small aspect ratio error

    if (Math.abs(width - height) <= tolerance) {
      setEditCategoryImage(file);
    } else {
      toast.error("Only square (1:1 ratio) images are allowed.");
      event.target.value = null; // Reset file input
    }

    URL.revokeObjectURL(objectUrl); // Clean up memory
  };

  img.onerror = () => {
    toast.error("Invalid image file.");
    URL.revokeObjectURL(objectUrl);
  };
};


  // Start editing a category
  const startEditing = (category) => {
    setEditingId(category._id);
    setEditCategoryName(category.title);
    setEditCategoryImage(category.image.url || "");
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingId(null);
    setEditCategoryName("");
    setEditCategoryImage("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-[70]">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Tag className="w-6 h-6 text-white" />
            <div>
              <h2 className="text-xl font-bold text-white">
                Manage Categories
              </h2>
              <p className="text-purple-100 text-sm">
                Add, edit, or delete categories
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white hover:text-gray-800 hover:bg-opacity-20 p-2 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col h-[600px]">
          {/* Search and Add New Section */}
          <div className="p-6 border-b border-gray-200">
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
            </div>

            {/* Add New Category */}
            {!isAddingNew ? (
              <button
                onClick={() => setIsAddingNew(true)}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg transition-colors"
              >
                <FolderPlus className="w-5 h-5" />
                <span>Add New Category</span>
              </button>
            ) : (
              <div className="flex items-center space-x-2">
                <div className="flex items-start space-x-4">
                  {/* Image Upload Section */}
                  <div className="flex flex-col items-center space-y-3">
                    <div className="relative">
                      {newCategoryImage ? (
                        <div className="relative">
                          <img
                            src={URL.createObjectURL(newCategoryImage)}
                            alt="Category preview"
                            className="w-20 h-20 object-cover rounded-2xl border-2 border-gray-200"
                          />
                          <button
                            onClick={() => setNewCategoryImage(null)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-all duration-200 group"
                        >
                          <Camera className="w-6 h-6 text-gray-400 group-hover:text-purple-500 transition-colors" />
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs text-purple-600 hover:text-purple-800 font-medium transition-colors"
                    >
                      {newCategoryImage ? "Change" : "Add Image"}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Category name..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    onKeyPress={(e) => e.key === "Enter" && handleAddNew()}
                    autoFocus
                  />
                  <button
                    onClick={handleAddNew}
                    disabled={!newCategoryName.trim() || loading}
                    className="px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg transition-colors"
                  >
                    <Save className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      setIsAddingNew(false);
                      setNewCategoryName("");
                    }}
                    className="px-4 py-3 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Categories List */}
          <div className="flex-1 overflow-y-auto p-6 mb-10">
            {filteredCategories.length === 0 ? (
              <div className="text-center py-12">
                <Tag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm ? "No categories found" : "No categories yet"}
                </h3>
                <p className="text-gray-500">
                  {searchTerm
                    ? "Try adjusting your search term"
                    : "Add your first category to get started"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredCategories.map((category) => (
                  <div
                    key={category._id}
                    className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    {editingId === category._id ? (
                      // Edit Mode
                      <div className="flex items-center space-x-3 flex-1">
                        {/* Category Image in Edit Mode */}
                        <div className="flex-shrink-0">
                          <div className="relative">
                            {editCategoryImage ? (
                              <img
                                src={
                                  typeof editCategoryImage === "string"
                                    ? editCategoryImage
                                    : editCategoryImage
                                    ? URL.createObjectURL(editCategoryImage)
                                    : ""
                                }
                                alt="Category preview"
                                className="w-12 h-12 rounded-lg 
                      object-cover border-2 border-gray-300"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-gray-200 border-2 border-dashed border-gray-300 flex items-center justify-center">
                                <ImageIcon className="w-5 h-5 text-gray-400" />
                              </div>
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleEditImageUpload(e)}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              title="Change category image"
                            />
                          </div>
                        </div>

                        {/* Category Name Input */}
                        <input
                          type="text"
                          value={editCategoryName}
                          onChange={(e) => setEditCategoryName(e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                          onKeyPress={(e) =>
                            e.key === "Enter" && handleEdit(category._id)
                          }
                          autoFocus
                          placeholder="Category name"
                        />

                        {/* Action Buttons */}
                        <button
                          onClick={() => handleEdit(category._id)}
                          disabled={!editCategoryName.trim() || loading}
                          className="px-3 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg transition-colors"
                          title="Save changes"
                        >
                          {editLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={cancelEditing}
                          className="px-3 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded-lg transition-colors"
                          title="Cancel editing"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      // View Mode
                      <>
                        <div className="flex items-center space-x-3">
                          {/* Category Image */}
                          <div className="flex-shrink-0">
                            {category.image ? (
                              <img
                                src={category.image.url}
                                alt={category.title}
                                className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center">
                                <ImageIcon className="w-5 h-5 text-gray-400" />
                              </div>
                            )}
                          </div>

                          {/* Status Indicator */}
                          <div
                            className={`w-2 h-2 rounded-full ${
                              category.isActive ? "bg-green-500" : "bg-gray-400"
                            }`}
                          ></div>

                          {/* Category Title */}
                          <span className="font-medium text-gray-900">
                            {category.title}
                          </span>

                          {/* Status Badge */}
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              category.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {category.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => startEditing(category)}
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit category"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(category._id)}
                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title={
                              category.isActive
                                ? "Deactivate category"
                                : "Activate category"
                            }
                          >
                            {category.isActive ? (
                              <BadgeMinus className="w-4 h-4" />
                            ) : (
                              <BadgePlus className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default CategoryManagementModal;
