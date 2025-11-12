"use client";

import {
  UserX,
  Plus,
  User,
  Mail,
  Phone,
  MapPin,
  Edit,
  Trash2,
  Shield,
  UserCheck,
  Search,
  Filter,
  Eye,
  MoreVertical,
} from "lucide-react";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  getAllStaff,
  updateStaffBySuperadmin,
} from "@/services/staff";
import { toast } from "../Tost/Tost";
import EditTeamForm from "./EditTeamForm";
import EditPermissionModal from "./EditPermissionModal";
import RegisterMemberModal from "./RegisterMemberModal";

const TeamManagement = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [selectedMember, setSelectedMember] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isEditPermissionOpen, setIsEditPermissionOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false)

  // Add these handler functions to your component
  const toggleDropdown = (memberId) => {
    setOpenDropdown(openDropdown === memberId ? null : memberId);
  };

  const fetchTeamMembers = async () => {
    setLoading(true);
    try {
      const res = await getAllStaff();
      if (res.success) {
        setTeamMembers(res.staff);
        setFilteredMembers(res.staff);
      }
    } catch (error) {
      console.error("Error fetching team members:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isEditOpen && !isEditPermissionOpen) {
      fetchTeamMembers();
    }
  }, [isEditOpen, isEditPermissionOpen]);

  const handleToggleStatus = async (member) => {
    try {
      const action = { isactive: !member.isactive };
      const res = await updateStaffBySuperadmin(member._id, action);
      if (res.message !== "Staff profile updated successfully") {
        toast.error(res.message);
        return;
      }
      setOpenDropdown(null);
      fetchTeamMembers();
    } catch (error) {
      console.log("Error in update admin status", error);
    }
  };

  const handleEditInformation = (member) => {
    setEditData(member);
    setIsEditOpen(true);
    setOpenDropdown(null);
  };

  const handleEditPermissions = (member) => {
    setEditData(member);
    setIsEditPermissionOpen(true);
    setOpenDropdown(null);
  };

  

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (openDropdown && !event.target.closest(".relative")) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openDropdown]);

  // Simulate API call with your actual data structure

  // Filter and search functionality
  useEffect(() => {
    let filtered = teamMembers;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (member) =>
          member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          member.role.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by role
    if (selectedRole !== "all") {
      filtered = filtered.filter(
        (member) => member.role.toLowerCase() === selectedRole.toLowerCase()
      );
    }

    setFilteredMembers(filtered);
  }, [searchTerm, selectedRole, teamMembers]);



  const handleViewDetails = (member) => {
    setSelectedMember(member);
    setShowDetailsModal(true);
  };



  const getRoleColor = (role) => {
    const colors = {
      superadmin: "bg-red-100 text-red-800 border-red-200",
      admin: "bg-blue-100 text-blue-800 border-blue-200",
      employee: "bg-green-100 text-green-800 border-green-200",
    };
    return colors[role] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const getStatusColor = (isActive, isVerified) => {
    if (isActive && isVerified) return "bg-green-100 text-green-800";
    if (isActive && !isVerified) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getStatusText = (isActive, isVerified) => {
    if (isActive && isVerified) return "Active";
    if (isActive && !isVerified) return "Pending";
    return "Inactive";
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading team members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <User className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Team Management
                </h1>
                <p className="text-sm text-gray-500">
                  Manage your team members and their roles.
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={()=>{setIsAddMemberOpen(true)}}
                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Member
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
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
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                >
                  <option value="all">All Roles</option>
                  <option value="superadmin">Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="employee">Employee</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Members
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {teamMembers.length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <UserCheck className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-gray-900">
                  {teamMembers.filter((m) => m.isactive).length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <Shield className="w-6 h-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Admins</p>
                <p className="text-2xl font-bold text-gray-900">
                  {
                    teamMembers.filter(
                      (m) => m.role === "admin" || m.role === "superadmin"
                    ).length
                  }
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <User className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {teamMembers.filter((m) => !m.isVerified).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Team Members Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMembers.map((member) => (
            <div
              key={member._id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200"
            >
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      {member.profile?.url ? (
                        <Image
                          src={member.profile.url}
                          alt={member.name}
                          width={48}
                          height={48}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-gray-500" />
                        </div>
                      )}
                      <div
                        className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                          member.isactive ? "bg-green-500" : "bg-red-500"
                        }`}
                      ></div>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {member.name}
                      </h3>
                      <span
                        className={`inline-block px-2 py-1 text-xs font-medium rounded-full border ${getRoleColor(
                          member.role
                        )}`}
                      >
                        {member.role}
                      </span>
                    </div>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => toggleDropdown(member._id)}
                      className="p-1 text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>

                    {/* Dropdown Menu */}
                    {openDropdown === member._id && (
                      <div className="absolute right-0 top-8 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                        {/* Toggle Active/Inactive */}
                        <button
                          onClick={() => handleToggleStatus(member)}
                          className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                        >
                          {member.isactive ? (
                            <>
                              <UserX className="w-4 h-4 mr-3 text-red-500" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-4 h-4 mr-3 text-green-500" />
                              Activate
                            </>
                          )}
                        </button>

                        {/* Edit Information */}
                        <button
                          onClick={() => handleEditInformation(member)}
                          className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                        >
                          <Edit className="w-4 h-4 mr-3 text-blue-500" />
                          Edit Information
                        </button>

                        {/* Edit Permissions */}
                        <button
                          onClick={() => handleEditPermissions(member)}
                          className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                        >
                          <Shield className="w-4 h-4 mr-3 text-purple-500" />
                          Edit Permissions
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    <span className="truncate">{member.email}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="w-4 h-4 mr-2" />
                    <span>{member.phone}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mr-2" />
                    <span className="truncate">{member.address}</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span
                    className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                      member.isactive,
                      member.isVerified
                    )}`}
                  >
                    {getStatusText(member.isactive, member.isVerified)}
                  </span>
                  <span className="text-xs text-gray-500">
                    Joined {formatDate(member.createdAt)}
                  </span>
                </div>
                <div className="mt-4 flex space-x-2">
                  <button
                    onClick={() => handleViewDetails(member)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-3 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center justify-center"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredMembers.length === 0 && (
          <div className="text-center py-12">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No team members found
            </h3>
            <p className="text-gray-500">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}
      </div>

      {/* Member Details Modal */}
      {showDetailsModal && selectedMember && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Member Details
                </h2>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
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
                <div className="flex items-center space-x-4">
                  {selectedMember.profile?.url ? (
                    <Image
                      src={selectedMember.profile.url}
                      alt={selectedMember.name}
                      width={80}
                      height={80}
                      className="w-20 h-20 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
                      <User className="w-10 h-10 text-gray-500" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {selectedMember.name}
                    </h3>
                    <span
                      className={`inline-block px-3 py-1 text-sm font-medium rounded-full mt-2 border ${getRoleColor(
                        selectedMember.role
                      )}`}
                    >
                      {selectedMember.role}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">
                      Contact Information
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center text-sm">
                        <Mail className="w-4 h-4 mr-2 text-gray-400" />
                        <span>{selectedMember.email}</span>
                      </div>
                      <div className="flex items-center text-sm">
                        <Phone className="w-4 h-4 mr-2 text-gray-400" />
                        <span>{selectedMember.phone}</span>
                      </div>
                      <div className="flex items-center text-sm">
                        <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                        <span>{selectedMember.address}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">
                      Status & Dates
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Status:</span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            selectedMember.isactive,
                            selectedMember.isVerified
                          )}`}
                        >
                          {getStatusText(
                            selectedMember.isactive,
                            selectedMember.isVerified
                          )}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span>Joined:</span>
                        <span>{formatDate(selectedMember.createdAt)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span>Last Updated:</span>
                        <span>{formatDate(selectedMember.updatedAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                

                {selectedMember.permission.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">
                      Employee Permissions
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedMember.permission.map(
                        (permission, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full"
                          >
                            {permission}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowDetailsModal(false);
                   handleEditInformation(selectedMember);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  Edit Member
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Member Edit Modal */}
      <EditTeamForm
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          fetchTeamMembers()
        }}
        data={editData}
      />

      <EditPermissionModal
        isOpen={isEditPermissionOpen}
        onClose={() => {
          setIsEditPermissionOpen(false);
        }}
        data={editData}
      />

      <RegisterMemberModal
        isOpen={isAddMemberOpen}
        onClose={() => {setIsAddMemberOpen(false)
          fetchTeamMembers()}
        }
      />
    </div>
  );
};

export default TeamManagement;
