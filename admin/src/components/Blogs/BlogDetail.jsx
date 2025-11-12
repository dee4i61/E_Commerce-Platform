import { 
  X, 
  Calendar, 
  Tag, 
  Heart, 
  Share2, 
  Edit, 
  Trash2, 
  Clock,
  User,
  Eye,
  Bookmark,
  ExternalLink,
  Search,
  Link,
  FileText
} from "lucide-react";
import React, { useState, useEffect } from "react";
import parse from 'html-react-parser';

function BlogDetailModal({ blog, isOpen, onClose}) {

  console.log("BlogDetailModal blog:", blog);
  

  // Close modal on Escape key press
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden'; // Prevent background scroll
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Don't render if modal is not open or no blog data
  if (!isOpen || !blog) return null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };


  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Format description with proper paragraph breaks
  const formatDescription = (description) => {
    return parse(description);
  };

  const estimateReadTime = (text) => {
    const wordsPerMinute = 200;
    const wordCount = text.split(' ').length;
    const readTime = Math.ceil(wordCount / wordsPerMinute);
    return `${readTime} min read`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 bg-opacity-50 transition-opacity"
        onClick={handleOverlayClick}
      />
      
      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div 
          className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
            <div className="flex items-center space-x-4">
              <h2 className="text-lg font-semibold text-gray-900 truncate max-w-md">
                {blog.title}
              </h2>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Content */}
          <div className="overflow-y-auto max-h-[calc(90vh-80px)]">
            <div className="p-6">
              {/* Hero Image */}
              {
                blog?.image?.url && <div className="relative h-48 md:h-64 rounded-xl overflow-hidden mb-6 shadow-lg">
                <img
                  src={blog?.image?.url}
                  alt={blog.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />   
              </div>
              }
              

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {blog.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-700 text-sm font-medium rounded-full"
                  >
                    <Tag className="w-3 h-3 mr-1" />
                    {tag}
                  </span>
                ))}
              </div>

              {/* Title */}
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4 leading-tight">
                {blog.title}
              </h1>

              {/* Meta Information */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <User className="w-4 h-4 mr-2 text-gray-400" />
                  <span>Admin</span>
                </div>
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                  <span>{formatDate(blog.date)}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-2 text-gray-400" />
                  <span>{estimateReadTime(blog.description)}</span>
                </div>
               
              </div>

              {/* SEO Details Section */}
              {(blog.customUrl || blog.metaTitle || blog.metaDescription) && (
                <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 mb-6 border border-green-200">
                  <div className="flex items-center mb-4">
                    <Search className="w-5 h-5 text-green-600 mr-2" />
                    <h3 className="text-lg font-semibold text-gray-900">SEO Details</h3>
                  </div>
                  
                  <div className="space-y-4">
                    {/* Custom URL */}
                    {blog.customUrl && (
                      <div className="flex items-start space-x-3">
                        <Link className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-700 mb-1">Custom URL</div>
                          <div className="text-sm text-blue-600 bg-blue-50 px-3 py-2 rounded-md font-mono break-all">
                            {blog.customUrl}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Meta Title */}
                    {blog.metaTitle && (
                      <div className="flex items-start space-x-3">
                        <FileText className="w-4 h-4 text-purple-600 mt-1 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-700 mb-1">Meta Title</div>
                          <div className="text-sm text-gray-800 bg-white px-3 py-2 rounded-md border border-gray-200">
                            {blog.metaTitle}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Meta Description */}
                    {blog.metaDescription && (
                      <div className="flex items-start space-x-3">
                        <FileText className="w-4 h-4 text-orange-600 mt-1 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-700 mb-1">Meta Description</div>
                          <div className="text-sm text-gray-800 bg-white px-3 py-2 rounded-md border border-gray-200 leading-relaxed">
                            {blog.metaDescription}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Content */}
              <div className="prose prose-lg max-w-none mb-6">
               {formatDescription(blog.description)}
              </div>

             
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BlogDetailModal;