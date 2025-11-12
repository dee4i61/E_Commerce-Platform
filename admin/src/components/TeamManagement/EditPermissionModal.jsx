"use client";
import React, { useEffect, useState } from "react";
import { toast } from "../Tost/Tost";
import { assignPermission, updateStaffBySuperadmin, updateStaffPermissions } from "@/services/staff";
import { motion } from "framer-motion";

const EditPermissionModal = ({ isOpen, onClose, data }) => {
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    permission: [],
  });

  // Employee permission options
  const employeePermissions = [
    "product",
    "b2c_order",
    "coupons",
    "queries",
    "blogs",
    "reviews",
    "testimonial",
    "b2b_rfq",
  ];

  useEffect(() => {
    if (data) {
      setFormData({
        permission: data.permission || [],
      });
    }
  }, [data]);

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      
      const res = await updateStaffBySuperadmin(data._id, {permission : formData.permission});
      if (!res.success) {
        toast.error(res.message);
        return;
      }

      toast.success(res.message);
      onClose();
    } catch (error) {
      console.error("Error updating permissions:", error);
      toast.error(error.message || "Failed to update permissions");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePermissionChange = (permission) => {
    setFormData((prev) => {
      const currentPermissions = prev.permission;
      const isSelected = currentPermissions.includes(permission);

      return {
        ...prev,
        permission: isSelected
          ? currentPermissions.filter((p) => p !== permission)
          : [...currentPermissions, permission],
      };
    });
  };

  const getPermissionLabel = (permission) => {
    const labels = {
      product: "Product Management",
      b2c_order: "B2C Orders",
      coupons: "Coupons",
      queries: "Queries",
      blogs: "Blogs",
      team_management: "Team Management",
      Reviews: "Reviews",
      testimonial: "Testimonials",
      b2b_rfq: "B2B RFQ",
    };
    return labels[permission] || permission;
  };

  if (!isOpen) return null;

  return (
    <motion.div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onClick={onClose}
    >
      <motion.div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        style={{
          background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
          boxShadow:
            "0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.05)",
        }}
        initial={{ scale: 0.8, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 50 }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 25,
          duration: 0.4,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Edit Employee Permissions
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="space-y-6">
            {/* User Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-800 mb-2">Employee Details</h3>
              <p className="text-sm text-gray-600">Name: {data?.name}</p>
              <p className="text-sm text-gray-600">Role: {data?.role}</p>
              <p className="text-sm text-gray-600">Email: {data?.email}</p>
              <p className="text-sm text-gray-600">Phone: {data?.phone}</p>
              <p className="text-sm text-gray-600">
                Status: {data?.isactive ? "Active" : "Inactive"}
              </p>
            </div>

            {/* Employee Permissions */}
            <div>
              <h3 className="text-lg font-medium text-gray-800 mb-4">
                Employee Permissions
              </h3>
              <div className="space-y-3">
                {employeePermissions.map((permission) => (
                  <div key={permission} className="flex items-center">
                    <input
                      type="checkbox"
                      id={`permission-${permission}`}
                      checked={formData.permission.includes(permission)}
                      onChange={() => handlePermissionChange(permission)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label
                      htmlFor={`permission-${permission}`}
                      className="ml-3 text-sm font-medium text-gray-700 cursor-pointer"
                    >
                      {getPermissionLabel(permission)}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Permission Summary */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 mb-2">
                Current Permissions Summary
              </h4>
              <div className="text-sm text-blue-700">
                <p>
                  Selected Permissions:{" "}
                  {formData.permission.length > 0
                    ? formData.permission.map(p => getPermissionLabel(p)).join(", ")
                    : "None selected"}
                </p>
                <p className="mt-1">
                  Total: {formData.permission.length} of {employeePermissions.length} permissions
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-blue-400"
              >
                {isLoading ? "Updating..." : "Update Permissions"}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default EditPermissionModal;