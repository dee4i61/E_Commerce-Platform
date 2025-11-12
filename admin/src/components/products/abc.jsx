import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Edit2, Trash2, Save, Search, Tag, FolderPlus, BadgeMinus, BadgePlus, Upload, ImageIcon, Camera } from 'lucide-react';

const CategoryManagementModal = ({ 
  isOpen, 
  onClose, 
  onAddCategory, 
  onEditCategory, 
  onDeleteCategory 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editCategoryName, setEditCategoryName] = useState('');
  const [newCategoryImage, setNewCategoryImage] = useState(null);
  const [editCategoryImage, setEditCategoryImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([
    { _id: '1', title: 'Electronics', isActive: true, image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=100&h=100&fit=crop' },
    { _id: '2', title: 'Clothing', isActive: true, image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=100&h=100&fit=crop' },
    { _id: '3', title: 'Home & Garden', isActive: false, image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=100&h=100&fit=crop' },
    { _id: '4', title: 'Sports', isActive: true, image: null },
  ]);

  const fileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  // Handle image upload for new category
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setNewCategoryImage(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle image upload for editing category
  const handleEditImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setEditCategoryImage(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Filter categories based on search term
  const filteredCategories = categories.filter(category =>
    category.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Reset states when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSearchTerm('');
      setIsAddingNew(false);
      setEditingId(null);
      setNewCategoryName('');
      setEditCategoryName('');
      setNewCategoryImage(null);
      setEditCategoryImage(null);
    }
  }, [isOpen]);

  // Handle adding new category
  const handleAddNew = async () => {
    if (!newCategoryName.trim()) return;
    
    setLoading(true);
    try {
      // Simulate API call
      const newCategory = {
        _id: Date.now().toString(),
        title: newCategoryName.trim(),
        isActive: true,
        image: newCategoryImage
      };
      setCategories(prev => [...prev, newCategory]);
      
      setNewCategoryName('');
      setNewCategoryImage(null);
      setIsAddingNew(false);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error adding category:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle editing category
  const handleEdit = async (categoryId) => {
    if (!editCategoryName.trim()) return;
    
    setLoading(true);
    try {
      setCategories(prev => prev.map(cat => 
        cat._id === categoryId 
          ? { ...cat, title: editCategoryName.trim(), image: editCategoryImage || cat.image }
          : cat
      ));
      
      setEditingId(null);
      setEditCategoryName('');
      setEditCategoryImage(null);
      
      // Reset file input
      if (editFileInputRef.current) {
        editFileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error editing category:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle deleting category
  const handleDelete = async (categoryId) => {
    try {
      setCategories(prev => prev.map(cat => 
        cat._id === categoryId 
          ? { ...cat, isActive: !cat.isActive }
          : cat
      ));
    } catch (error) {
      console.error('Error toggling category:', error);
    }
  };

  // Start editing a category
  const startEditing = (category) => {
    setEditingId(category._id);
    setEditCategoryName(category.title);
    setEditCategoryImage(category.image);
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingId(null);
    setEditCategoryName('');
    setEditCategoryImage(null);
    if (editFileInputRef.current) {
      editFileInputRef.current.value = '';
    }
  };

  // Cancel adding new
  const cancelAddingNew = () => {
    setIsAddingNew(false);
    setNewCategoryName('');
    setNewCategoryImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[70]">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-8 py-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-2xl">
              <Tag className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Category Management</h2>
              <p className="text-white/80 text-sm">Organize your products with images and categories</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/20 p-3 rounded-xl transition-all duration-200"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col h-[700px]">
          {/* Search and Add New Section */}
          <div className="p-8 border-b border-gray-100">
            {/* Search */}
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-50 focus:bg-white transition-all duration-200"
              />
            </div>

            {/* Add New Category */}
            {!isAddingNew ? (
              <button
                onClick={() => setIsAddingNew(true)}
                className="w-full flex items-center justify-center space-x-3 px-6 py-4 bg-gradient-to-r from-purple-50 to-indigo-50 hover:from-purple-100 hover:to-indigo-100 text-purple-700 border border-purple-200 rounded-2xl transition-all duration-200 hover:shadow-lg group"
              >
                <FolderPlus className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
                <span className="font-medium">Add New Category</span>
              </button>
            ) : (
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-2xl border border-gray-200">
                <div className="flex items-start space-x-4">
                  {/* Image Upload Section */}
                  <div className="flex flex-col items-center space-y-3">
                    <div className="relative">
                      {newCategoryImage ? (
                        <div className="relative">
                          <img
                            src={newCategoryImage}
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
                      {newCategoryImage ? 'Change' : 'Add Image'}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>

                  {/* Input and Actions */}
                  <div className="flex-1 flex items-center space-x-3">
                    <input
                      type="text"
                      placeholder="Enter category name..."
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
                      onKeyPress={(e) => e.key === 'Enter' && handleAddNew()}
                      autoFocus
                    />
                    <button
                      onClick={handleAddNew}
                      disabled={!newCategoryName.trim() || loading}
                      className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-green-300 disabled:to-green-400 text-white rounded-xl transition-all duration-200 hover:shadow-lg disabled:cursor-not-allowed"
                    >
                      <Save className="w-5 h-5" />
                    </button>
                    <button
                      onClick={cancelAddingNew}
                      className="px-6 py-3 bg-gradient-to-r from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600 text-white rounded-xl transition-all duration-200 hover:shadow-lg"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Categories List */}
          <div className="flex-1 overflow-y-auto p-8">
            {filteredCategories.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <Tag className="w-12 h-12 text-purple-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {searchTerm ? 'No categories found' : 'No categories yet'}
                </h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  {searchTerm ? 'Try adjusting your search term to find the category you\'re looking for' : 'Create your first category with an image to get started organizing your products'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredCategories.map((category) => (
                  <div
                    key={category._id}
                    className="bg-white border border-gray-200 hover:border-purple-300 rounded-2xl p-6 transition-all duration-200 hover:shadow-lg group"
                  >
                    {editingId === category._id ? (
                      // Edit Mode
                      <div className="space-y-4">
                        <div className="flex items-start space-x-4">
                          {/* Edit Image Section */}
                          <div className="flex flex-col items-center space-y-2">
                            <div className="relative">
                              {editCategoryImage ? (
                                <div className="relative">
                                  <img
                                    src={editCategoryImage}
                                    alt="Category preview"
                                    className="w-16 h-16 object-cover rounded-xl border-2 border-gray-200"
                                  />
                                  <button
                                    onClick={() => setEditCategoryImage(null)}
                                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                                  >
                                    <X className="w-2 h-2" />
                                  </button>
                                </div>
                              ) : category.image ? (
                                <img
                                  src={category.image}
                                  alt={category.title}
                                  className="w-16 h-16 object-cover rounded-xl border-2 border-gray-200"
                                />
                              ) : (
                                <div 
                                  onClick={() => editFileInputRef.current?.click()}
                                  className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-all duration-200"
                                >
                                  <ImageIcon className="w-5 h-5 text-gray-400" />
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => editFileInputRef.current?.click()}
                              className="text-xs text-purple-600 hover:text-purple-800 font-medium transition-colors"
                            >
                              Change
                            </button>
                            <input
                              ref={editFileInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handleEditImageUpload}
                              className="hidden"
                            />
                          </div>

                          {/* Edit Input */}
                          <div className="flex-1">
                            <input
                              type="text"
                              value={editCategoryName}
                              onChange={(e) => setEditCategoryName(e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 mb-3"
                              onKeyPress={(e) => e.key === 'Enter' && handleEdit(category._id)}
                              autoFocus
                            />
                          </div>
                        </div>

                        {/* Edit Actions */}
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleEdit(category._id)}
                            disabled={!editCategoryName.trim() || loading}
                            className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-green-300 disabled:to-green-400 text-white rounded-lg transition-all duration-200 text-sm font-medium"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="px-4 py-2 bg-gradient-to-r from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600 text-white rounded-lg transition-all duration-200 text-sm font-medium"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      // View Mode
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          {/* Category Image */}
                          <div className="relative">
                            {category.image ? (
                              <img
                                src={category.image}
                                alt={category.title}
                                className="w-16 h-16 object-cover rounded-xl border-2 border-gray-200"
                              />
                            ) : (
                              <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center">
                                <ImageIcon className="w-6 h-6 text-gray-400" />
                              </div>
                            )}
                            <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${category.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                          </div>

                          {/* Category Info */}
                          <div>
                            <h3 className="font-semibold text-gray-900 text-lg">{category.title}</h3>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium mt-1 ${category.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                              {category.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => startEditing(category)}
                            className="p-3 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200 group"
                            title="Edit category"
                          >
                            <Edit2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                          </button>
                          <button
                            onClick={() => handleDelete(category._id)}
                            className={`p-3 text-gray-500 rounded-xl transition-all duration-200 group ${category.isActive ? 'hover:text-red-600 hover:bg-red-50' : 'hover:text-green-600 hover:bg-green-50'}`}
                            title={category.isActive ? 'Deactivate category' : 'Activate category'}
                          >
                            {category.isActive ? 
                              <BadgeMinus className="w-5 h-5 group-hover:scale-110 transition-transform" /> : 
                              <BadgePlus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            }
                          </button>
                        </div>
                      </div>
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