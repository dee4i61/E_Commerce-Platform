'use client';

import { Pen, Plus, Search, Calendar, Tag, Heart, Eye, Edit, Trash2, Filter } from "lucide-react";
import React, { useEffect, useState } from "react";
import BlogDetailModal from "./BlogDetail";
import { getAllBlogs, deleteBlogById } from "@/services/blogs";
import { toast } from "../Tost/Tost";
import AddBlogModal from "./AddBlogModal";

function BlogManage() {
  const [blogs, setBlogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editBlog, setEditBlog] = useState(null);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const res = await getAllBlogs();
      if (res.blogs.length === 0) {
        toast.error("No blogs found");
        return;
      }
      setBlogs(res.blogs || []);
    } catch (error) {
      console.error("Error fetching blogs:", error.message);
      toast.error("Failed to fetch blogs. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [isAddModalOpen]);

  const handleDeleteBlog = async (blogId) => {
    if (!confirm("Are you sure you want to delete this blog?")) return;
    
    try {
      setLoading(true);
      const response = await deleteBlogById(blogId);
      if (!response.success) {
        toast.error(response.message || "Failed to delete blog");
        return;
      }
      toast.success("Blog deleted successfully!");
      setBlogs(blogs.filter(blog => blog._id !== blogId));
    } catch (error) {
      console.error("Error deleting blog:", error);
      toast.error("Failed to delete blog. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditBlog = (blog) => {
    setEditBlog(blog);
    setIsAddModalOpen(true);
  };

  const handleAddBlog = () => {
    setEditBlog(null);
    setIsAddModalOpen(true);
  };

  const handleViewBlog = (blog) => {
    setSelectedBlog(blog);
    setIsModalOpen(true);
  };

  const allTags = [...new Set(blogs.flatMap(blog => blog.tags))];

  const filteredBlogs = blogs.filter(blog => {
    const matchesSearch = blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         blog.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = selectedTag === "" || blog.tags.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const truncateDescription = (description, maxLength = 150) => {
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength) + "...";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Pen className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Blogs</h1>
                <p className="text-sm text-gray-500">
                  Create & Manage your Blogs ({blogs.length} total)
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleAddBlog}
                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 shadow-sm"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Blog
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search blogs by title or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white min-w-[150px]"
              >
                <option value="">All Tags</option>
                {allTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            Showing {filteredBlogs.length} of {blogs.length} blogs
          </p>
        </div>
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Loading Blogs...</p>
          </div>
        )}
        {!loading && filteredBlogs.length === 0 ? (
          <div className="text-center py-12">
            <Pen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No blogs found</h3>
            <p className="text-gray-500">
              {searchTerm || selectedTag ? "Try adjusting your filters" : "Create your first blog to get started"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBlogs.map((blog) => (
              <div key={blog._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200 group">
                <div className="relative h-48 bg-gray-200 overflow-hidden">
                  <img
                    src={blog?.image?.url}
                    alt={blog.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute top-3 right-3">
                    {blog.like && (
                      <div className="bg-red-500 text-white px-2 py-1 rounded-full text-xs flex items-center">
                        <Heart className="w-3 h-3 mr-1 fill-current" />
                        {blog.likesBy.filter(like => like !== null).length}
                      </div>
                    )}
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-bold text-gray-900 leading-tight line-clamp-2 flex-1">
                      {blog.title}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditBlog(blog)}
                        className="text-gray-500 hover:text-blue-600 transition-colors"
                        title="Edit Blog"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteBlog(blog._id)}
                        className="text-gray-500 hover:text-red-600 transition-colors"
                        title="Delete Blog"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {blog.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full"
                      >
                        <Tag className="w-3 h-3 mr-1" />
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {formatDate(blog.date)}
                    </div>
                    <div 
                      className="flex items-center cursor-pointer hover:text-blue-600 transition-colors" 
                      onClick={() => handleViewBlog(blog)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <BlogDetailModal
        blog={selectedBlog}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
      <AddBlogModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        blog={editBlog}
        isEditMode={!!editBlog}
      />
    </div>
  );
}

export default BlogManage;