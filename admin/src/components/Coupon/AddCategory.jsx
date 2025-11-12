import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Check } from 'lucide-react';
import { fetchAllCategory } from '@/services/products';

 const AddCategory = ({ 
  selectedCategoryIds = [], 
  onSelectionChange,
  placeholder = "Select categories...",
  label = "Categories",
  error = null,
  disabled = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  const [ categories ,setCategories] = useState([])

   const fetchCategory = async () => {
      try {
        const res = await fetchAllCategory();
        setCategories(res.categories);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
  
    useEffect(() => {
      fetchCategory();
    }, []);

  // Filter categories based on search term
  const filteredCategories = categories.filter(category =>
    category.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get selected categories for display
  const selectedCategories = categories.filter(category =>
    selectedCategoryIds.includes(category._id)
  );

  // Handle clicking outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Toggle category selection
  const toggleCategory = (categoryId) => {
    onSelectionChange(categoryId);
  };

  // Remove category from selection
  const removeCategory = (categoryId, e) => {
    e.stopPropagation();
   onSelectionChange(categoryId);
  };

  // Clear all selections
  const clearAll = (e) => {
    e.stopPropagation();
    onSelectionChange([]);
  };

  return (
    <div className="w-full">
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}

      {/* Main dropdown container */}
      <div className="relative" ref={dropdownRef}>
        {/* Selected categories display / dropdown trigger */}
        <div
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={`
            min-h-[44px] w-full px-3 py-2 border rounded-lg bg-white cursor-pointer
            flex items-center justify-between gap-2
            ${disabled ? 'bg-gray-50 cursor-not-allowed' : 'hover:border-blue-400'}
            ${error ? 'border-red-300' : 'border-gray-300'}
            ${isOpen ? 'border-blue-500 ring-1 ring-blue-500' : ''}
            transition-colors duration-200
          `}
        >
          <div className="flex-1 flex flex-wrap gap-1">
            {selectedCategories.length === 0 ? (
              <span className="text-gray-400 text-sm">{placeholder}</span>
            ) : (
              selectedCategories.map((category) => (
                <span
                  key={category._id}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-xs font-medium"
                >
                  <img
                    src={category?.image?.url}
                    alt={category.title}
                    className="w-4 h-4 rounded object-cover"
                  />
                  {category.title}
                  {!disabled && (
                    <button
                      onClick={(e) => removeCategory(category._id, e)}
                      className="ml-1 hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))
            )}
          </div>

          <div className="flex items-center gap-2">
            {selectedCategories.length > 0 && !disabled && (
              <button
                onClick={clearAll}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                title="Clear all"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <ChevronDown
              className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </div>
        </div>

        {/* Dropdown menu */}
        {isOpen && !disabled && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-hidden">
            {/* Search input */}
            <div className="p-2 border-b border-gray-200">
              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                autoFocus
              />
            </div>

            {/* Category list */}
            <div className="max-h-48 overflow-y-auto">
              {filteredCategories.length === 0 ? (
                <div className="px-3 py-2 text-sm text-gray-500 text-center">
                  {searchTerm ? 'No categories found' : 'No categories available'}
                </div>
              ) : (
                filteredCategories.map((category) => {
                  const isSelected = selectedCategoryIds.includes(category._id);
                  return (
                    <div
                      key={category._id}
                      onClick={() => toggleCategory(category._id)}
                      className={`
                        px-3 py-2 cursor-pointer flex items-center gap-3 hover:bg-gray-50
                        ${isSelected ? 'bg-blue-50' : ''}
                        transition-colors duration-150
                      `}
                    >
                      {/* Category image */}
                      <img
                        src={category.image.url}
                        alt={category.title}
                        className="w-8 h-8 rounded object-cover flex-shrink-0"
                      />
                      
                      {/* Category title */}
                      <span className="flex-1 text-sm text-gray-700">
                        {category.title}
                      </span>
                      
                      {/* Checkbox */}
                      <div className={`
                        w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0
                        ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}
                        transition-colors duration-150
                      `}>
                        {isSelected && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}

      {/* Helper text */}
      <p className="mt-1 text-xs text-gray-500">
        {selectedCategories.length} categor{selectedCategories.length === 1 ? 'y' : 'ies'} selected
      </p>
    </div>
  );
};

export default  AddCategory

