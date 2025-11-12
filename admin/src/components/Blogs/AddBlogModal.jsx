"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Upload,
  Image as ImageIcon,
  Tag,
  FileText,
  Type,
  Loader2,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from "lucide-react";
import { createBlog, updateBlogById } from "@/services/blogs";
import { toast } from "../Tost/Tost";
import RichTextEditor from "./RichTextEditor";

// const RichTextEditor = ({ value, onChange, error, placeholder }) => {
//   const editorRef = useRef(null);
//   const [isEditorFocused, setIsEditorFocused] = useState(false);

//   useEffect(() => {
//     if (editorRef.current && value !== editorRef.current.innerHTML) {
//       editorRef.current.innerHTML = value || "";
//     }
//   }, [value]);

//   const handleEditorChange = () => {
//     if (editorRef.current) {
//       const content = editorRef.current.innerHTML;
//       onChange(content);
//     }
//   };

//   const executeCommand = (command, value = null) => {
//     document.execCommand(command, false, value);
//     editorRef.current?.focus();
//     handleEditorChange();
//   };

//   const handleKeyDown = (e) => {
//     if (e.key === "Tab") {
//       e.preventDefault();
//       executeCommand("insertHTML", "&nbsp;&nbsp;&nbsp;&nbsp;");
//     }
//   };

//   const insertLink = () => {
//     const url = prompt("Enter URL:");
//     if (url) {
//       executeCommand("createLink", url);
//     }
//   };

//   const toolbarButtons = [
//     { command: "bold", icon: Bold, title: "Bold (Ctrl+B)" },
//     { command: "italic", icon: Italic, title: "Italic (Ctrl+I)" },
//     { command: "underline", icon: Underline, title: "Underline (Ctrl+U)" },
//     { command: "separator" },
//     { command: "justifyLeft", icon: AlignLeft, title: "Align Left" },
//     { command: "justifyCenter", icon: AlignCenter, title: "Align Center" },
//     { command: "justifyRight", icon: AlignRight, title: "Align Right" },
//     { command: "separator" },
//     {
//       command: "createLink",
//       icon: Link,
//       title: "Insert Link",
//       action: insertLink,
//     },
//   ];

//   return (
//     <div
//       className={`border rounded-lg overflow-hidden ${
//         error ? "border-red-300 bg-red-50" : "border-gray-300"
//       } ${isEditorFocused ? "ring-2 ring-blue-500 border-transparent" : ""}`}
//     >
//       <div className="bg-gray-50 border-b border-gray-200 p-2 flex items-center space-x-1">
//         {toolbarButtons.map((button, index) => {
//           if (button.command === "separator") {
//             return <div key={index} className="w-px h-6 bg-gray-300 mx-1" />;
//           }
//           const Icon = button.icon;
//           return (
//             <button
//               key={button.command}
//               type="button"
//               onClick={button.action || (() => executeCommand(button.command))}
//               className="p-2 rounded hover:bg-gray-200 transition-colors"
//               title={button.title}
//             >
//               <Icon className="w-4 h-4 text-gray-600" />
//             </button>
//           );
//         })}
//       </div>
//       <div
//         ref={editorRef}
//         contentEditable
//         onInput={handleEditorChange}
//         onFocus={() => setIsEditorFocused(true)}
//         onBlur={() => setIsEditorFocused(false)}
//         onKeyDown={handleKeyDown}
//         className="min-h-[200px] p-4 outline-none prose prose-sm max-w-none"
//         style={{
//           wordWrap: "break-word",
//           overflowWrap: "break-word",
//         }}
//         suppressContentEditableWarning={true}
//         data-placeholder={placeholder}
//       />
//       <style jsx>{`
//         [contenteditable]:empty:before {
//           content: attr(data-placeholder);
//           color: #9ca3af;
//           pointer-events: none;
//         }
//       `}</style>
//     </div>
//   );
// };

const AddBlogModal = ({ isOpen, onClose, blog, isEditMode = false }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    metaTitle: "",
    metaDescription: "",
    customUrl: "",
    tags: "",
    image: null,
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditMode && blog) {
      setFormData({
        title: blog.title || "",
        description: blog.description || "",
        metaTitle: blog.metaTitle || "",
        metaDescription: blog.metaDescription || "",
        customUrl: blog.customUrl || "",
        tags: blog.tags?.join(", ") || "",
        image: null,
      });
      setImagePreview(blog.image?.url || null);
    } else {
      setFormData({
        title: "",
        description: "",
        metaTitle: "",
        metaDescription: "",
        customUrl: "",
        tags: "",
        image: null,
      });
      setImagePreview(null);
      setErrors({});
    }
  }, [isOpen, isEditMode, blog]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleDescriptionChange = (htmlContent) => {
    setFormData((prev) => ({ ...prev, description: htmlContent }));
    if (errors.description) {
      setErrors((prev) => ({ ...prev, description: "" }));
    }
  };

 const handleImageChange = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      const aspectRatio = img.width / img.height;

      // Acceptable rectangle range (e.g., between 1.3:1 and 2:1, adjust as needed)
      if (aspectRatio >= 1.3 && aspectRatio <= 2.0) {
        setFormData((prev) => ({ ...prev, image: file }));
        setImagePreview(event.target.result);

        if (errors.image) {
          setErrors((prev) => ({ ...prev, image: "" }));
        }
      } else {
        setErrors((prev) => ({
          ...prev,
          image: "Image must be a proper rectangle (e.g., 16:9 or 4:3).",
        }));
        toast.error("Image must be a proper rectangle (e.g., 16:9 or 4:3).")
        setFormData((prev) => ({ ...prev, image: null }));
        setImagePreview(null);
      }
    };
    img.src = event.target.result;
  };

  reader.readAsDataURL(file);
};


  const getTextContent = (html) => {
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }
    const textContent = getTextContent(formData.description);
    if (!textContent.trim()) {
      newErrors.description = "Description is required";
    } else if (textContent.length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    }
    if (
      formData.tags.trim() &&
      formData.tags.split(",").some((tag) => tag.trim().length < 2)
    ) {
      newErrors.tags = "Each tag must be at least 2 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setLoading(true);
    try {
      if (isEditMode) {
        const response = await updateBlogById(blog._id, {
          title: formData.title,
          description: formData.description,
          tags: formData.tags,
          imageFile: formData.image,
          metaTitle: formData.metaTitle,
          metaDescription: formData.metaDescription,
          customUrl: formData.customUrl,
        });
        if (!response.success) {
          toast.error(response.message || "Failed to update blog");
          return;
        }
        toast.success("Blog updated successfully!");
      } else {
        const response = await createBlog({
          title: formData.title,
          description: formData.description,
          tags: formData.tags,
          imageFile: formData.image,
          metaTitle: formData.metaTitle,
          metaDescription: formData.metaDescription,
          customUrl: formData.customUrl,
        });
        if (!response.message) {
          toast.error(response.message || "Failed to create blog");
          return;
        }
        toast.success("Blog created successfully!");
      }
      onClose();
    } catch (error) {
      console.error("Error:", error);
      toast.error(
        `Failed to ${isEditMode ? "update" : "create"} blog. Please try again.`
      );
    } finally {
      setLoading(false);
    }
  };

  const removeImage = () => {
    setFormData((prev) => ({ ...prev, image: null }));
    setImagePreview(null);
  };

  if (!isOpen) return null;

  const textContent = getTextContent(formData.description);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-black/50 bg-opacity-50 transition-opacity"
        onClick={onClose}
      />
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative w-full max-w-4xl h-[80vh] overflow-scroll transform rounded-xl bg-white shadow-2xl transition-all">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <div className="flex items-center space-x-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {isEditMode ? "Edit Blog" : "Create New Blog"}
                </h3>
                <p className="text-sm text-gray-500">
                  {isEditMode
                    ? "Update your blog post"
                    : "Share your thoughts with the world"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Type className="w-4 h-4 mr-2 text-gray-500" />
                  Blog Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter an engaging title for your blog..."
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-colors ${
                    errors.title
                      ? "border-red-300 bg-red-50"
                      : "border-gray-300"
                  }`}
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                )}
              </div>
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4 mr-2 text-gray-500" />
                  Blog Content
                </label>
                <RichTextEditor
                  value={formData.description}
                  onChange={handleDescriptionChange}
                  error={errors.description}
                  placeholder="Write your blog content here. Use the toolbar to format your text..."
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.description}
                  </p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  {textContent.length} characters
                </p>
              </div>
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Tag className="w-4 h-4 mr-2 text-gray-500" />
                  Tags (Optional)
                </label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  placeholder="technology, programming, web development (comma separated)"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-colors ${
                    errors.tags ? "border-red-300 bg-red-50" : "border-gray-300"
                  }`}
                />
                {errors.tags && (
                  <p className="mt-1 text-sm text-red-600">{errors.tags}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Separate tags with commas to help categorize your blog
                </p>
              </div>
              <div>
  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
    <ImageIcon className="w-4 h-4 mr-2 text-gray-500" />
    Featured Image (Optional)
  </label>
  <p className="text-xs text-gray-500 mb-3">
    Upload a rectangular image (recommended aspect ratio 16:9 or 4:3). 
    Supported formats: PNG, JPG, GIF. Max size: 10MB.
  </p>

  {!imagePreview ? (
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
      <input
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="hidden"
        id="image-upload"
      />
      <label htmlFor="image-upload" className="cursor-pointer">
        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-600 mb-1">
          Click to upload or drag and drop
        </p>
        <p className="text-xs text-gray-500">
          PNG, JPG, GIF up to 10MB
        </p>
      </label>
    </div>
  ) : (
    <div className="relative">
      <img
        src={imagePreview}
        alt="Preview"
        className="w-full h-48 object-cover rounded-lg border border-gray-200"
      />
      <button
        type="button"
        onClick={removeImage}
        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )}
</div>

              <div className="mt-6">
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Type className="w-4 h-4 mr-2 text-gray-500" />
                  Meta Title
                </label>
                <input
                  type="text"
                  name="metaTitle"
                  value={formData.metaTitle}
                  onChange={handleInputChange}
                  placeholder="Enter a meta title for SEO (max 60 characters)"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-colors ${
                    errors.metaTitle
                      ? "border-red-300 bg-red-50"
                      : "border-gray-300"
                  }`}
                />
                {errors.metaTitle && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.metaTitle}
                  </p>
                )}
              </div>
              <div className="mt-6">
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Type className="w-4 h-4 mr-2 text-gray-500" />
                  Meta Description
                </label>
                <textarea
                  name="metaDescription"
                  value={formData.metaDescription}
                  onChange={handleInputChange}
                  placeholder="Enter a meta description for SEO (max 160 characters)"
                  rows={3}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-colors ${
                    errors.metaDescription
                      ? "border-red-300 bg-red-50"
                      : "border-gray-300"
                  }`}
                />
                {errors.metaDescription && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.metaDescription}
                  </p>
                )}
              </div>
              <div className="mt-6">
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Type className="w-4 h-4 mr-2 text-gray-500" />
                  Custom URL Slug
                </label>
                <input
                  type="text"
                  name="customUrl"
                  value={formData.customUrl}
                  onChange={handleInputChange}
                  placeholder="Enter custom URL slug (e.g. how-to-grow-online)"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-colors ${
                    errors.customUrl
                      ? "border-red-300 bg-red-50"
                      : "border-gray-300"
                  }`}
                />
                {errors.customUrl && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.customUrl}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition-colors flex items-center"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {isEditMode ? "Updating..." : "Creating..."}
                  </>
                ) : isEditMode ? (
                  "Update Blog"
                ) : (
                  "Create Blog"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddBlogModal;
