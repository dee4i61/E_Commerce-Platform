"use client";
import React, { useState, useEffect } from "react";
import {
  Star,
  Edit,
  Trash2,
  Plus,
  Quote,
  Calendar,
  BarChart3,
  TrendingUp,
  Users,
  Award,
  Search,
  Filter,
  User,
  Eye,
} from "lucide-react";
import AddTestimonial from "./AddTestimonial";
import {
  createTestimonialService,
  deleteTestimonialByIdService,
  getAllTestimonialsService,
  updateTestimonialByIdService
} from "@/services/testimonial";
import { ExpandableMessage, MessageModal } from "./MessageModal";

const TestimonialManager = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedTestimonial, setSelectedTestimonial] = useState(null);
  const [loading , setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    designation: "",
    message: "",
    rating: 5,
  });
  const [errors, setErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRating, setFilterRating] = useState("all");

  const fetchTestimonials = async () => {
    try {
      const data = await getAllTestimonialsService();
      if (Array.isArray(data)) {
        setTestimonials(data);
      } else if (Array.isArray(data.testimonials)) {
        setTestimonials(data?.testimonials || []);
      } else {
        console.error("Unexpected testimonial format", data);
        setTestimonials([]);
      }
    } catch (error) {
      console.error("Failed to load testimonials:", error);
    }
  };


  useEffect(() => {
    fetchTestimonials();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.message.trim()) newErrors.message = "Message is required";
    if (formData.rating < 1 || formData.rating > 5)
      newErrors.rating = "Rating must be between 1 and 5";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true)
    if (!validateForm()) return;

    try {
      if (editingId) {
        const updatedTestimonial = await updateTestimonialByIdService(editingId, formData);
        setTestimonials((prev) =>
          prev.map((t) => (t._id === editingId ? updatedTestimonial : t))
        );
      } else {
        const newTestimonial = await createTestimonialService(formData);
        setTestimonials((prev) => [newTestimonial.testimonial, ...prev]);
      }

      await fetchTestimonials();
      resetForm(); 
    } catch (error) {
      console.error("Failed to save testimonial", error);
    }finally{
      setLoading(false)
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this testimonial?")) {
      try {
        await deleteTestimonialByIdService(id);
        await fetchTestimonials();
      } catch (error) {
        console.error("Failed to delete testimonial", error);
      }
    }
  };

  const handleEdit = (testimonial) => {
    setFormData({
      name: testimonial.name,
      designation: testimonial.designation,
      message: testimonial.message,
      rating: testimonial.rating,
    });
    setEditingId(testimonial._id);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      designation: "",
      message: "",
      rating: 5,
    });
    setEditingId(null);
    setShowForm(false);
    setErrors({});
  };

  const StarRating = ({ rating, onRatingChange, interactive = false }) => (
    <div className="flex space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-6 h-6 transition-all duration-200 ${star <= rating
            ? "text-amber-400 fill-amber-400 drop-shadow-sm"
            : "text-gray-300 hover:text-amber-200"
            } ${interactive ? "cursor-pointer hover:scale-110" : ""}`}
          onClick={interactive ? () => onRatingChange(star) : undefined}
        />
      ))}
    </div>
  );

  const validTestimonials = testimonials.filter(
    (t) => t && typeof t.rating === "number"
  );

  const averageRating =
    validTestimonials.length > 0
      ? (
        validTestimonials.reduce((sum, t) => sum + t.rating, 0) /
        validTestimonials.length
      ).toFixed(1)
      : 0;

  // Filter testimonials with proper null/undefined checks
  const filteredTestimonials = testimonials.filter((testimonial) => {
    // First check if testimonial exists and has required properties
    if (!testimonial || !testimonial.name || typeof testimonial.rating !== "number")
      return false;

    const matchesSearch = testimonial.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      testimonial.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (testimonial.designation && testimonial.designation.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRating = filterRating === "all" || testimonial.rating.toString() === filterRating;

    return matchesSearch && matchesRating;
  });

   const openModal = (testimonial) => {
    setSelectedTestimonial(testimonial);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTestimonial(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/50 to-purple-50/50 py-8 sm:py-1">
      <div className="relative ">

        {/* Header */}
         {/* Header */}
              <div className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-4">
                      <User className="w-8 h-8 text-blue-600" />
                      <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                          Testimonial Management
                        </h1>
                        <p className="text-sm text-gray-500">
                           Manage and showcase authentic customer feedback
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={()=>{setShowForm(!showForm)}}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 cursor-pointer"
                      >
                        <Plus className="w-5 h-5 mr-2" />
                        Add Testimonial
                      </button>
                    </div>
                  </div>
                </div>
              </div>


              {/* Search and Filter Bar */}
{testimonials.length > 0 &&
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6 mt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search members by name, email, or role..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  value={filterRating}
                  onChange={(e) => setFilterRating(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                >
                   <option value="all">All Ratings</option>
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
              </div>
            </div>
          </div>
        </div>
  }
       

      

        {/* Form */}
        {showForm && (
          <AddTestimonial
            formData={formData}
            setFormData={setFormData}
            errors={errors}
            editingId={editingId}
            handleSubmit={handleSubmit}
            resetForm={resetForm}
            StarRating={StarRating}
            onClose={()=>setShowForm(false)}
            loading={loading}
          />
        )}



      

        {/* Testimonials Section */}
        <div className="space-y-8">
          

          {filteredTestimonials.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-lg max-w-md mx-auto">
                <Quote className="w-20 h-20 text-gray-300 mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  {testimonials.length === 0 ? "No testimonials yet" : "No testimonials found"}
                </h3>
                <p className="text-gray-500">
                  {testimonials.length === 0
                    ? "Add your first testimonial to get started"
                    : "Try adjusting your search criteria"}
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl  bg-white/80 backdrop-blur-sm border border-gray-200">
               <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gradient-to-r from-blue-50 to-purple-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Designation</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Rating</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 min-w-[300px]">Message</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600">Date</th>
              <th className="px-6 py-3 text-center text-sm font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {filteredTestimonials.map((testimonial) => (
              <tr key={testimonial._id} className="hover:bg-blue-50 transition">
                <td className="px-6 py-4 font-medium text-gray-800">{testimonial.name}</td>
                <td className="px-6 py-4 text-blue-600">
                  {testimonial.designation || <span className="text-gray-400 italic">—</span>}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span className="font-semibold">{testimonial.rating}/5</span>
                  </div>
                </td>
                <td className="px-6 py-4 max-w-xs">
                  <ExpandableMessage message={testimonial.message} />
                </td>
                <td className="px-6 py-4 text-gray-500">
                  {new Date(testimonial.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => openModal(testimonial)}
                      className="text-gray-600 hover:text-gray-800 hover:bg-gray-100 p-1 rounded-full transition"
                      title="View full message"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(testimonial)}
                      className="text-blue-600 hover:text-blue-800 hover:bg-blue-100 p-1 rounded-full transition"
                      title="Edit testimonial"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(testimonial._id)}
                      className="text-red-600 hover:text-red-800 hover:bg-red-100 p-1 rounded-full transition"
                      title="Delete testimonial"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
               </table>
            </div>
          )}
          <MessageModal
        isOpen={isModalOpen}
        onClose={closeModal}
        testimonial={selectedTestimonial}
      />
        </div>

      </div>
    </div>
  );
};

export default TestimonialManager;