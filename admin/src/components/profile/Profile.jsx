'use client';

import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Shield, Key, LogOut, Settings, Edit3, Crown, UserCheck, 
  Phone, MapPin, Calendar, CheckCircle, XCircle, Camera, Save, X,
  Eye, EyeOff, Lock
} from 'lucide-react';
import { useDispatch } from 'react-redux';
import { getProfile, logoutStaff } from '@/services/authentication';
import { toast } from '../Tost/Tost';
import { useRouter } from 'next/navigation';
import { logout } from '@/store/authSlice';
import { updateProfile } from '@/services/profile';
import { changePassword } from '@/services/staff';


const ProfileComponent = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [editMode, setEditMode] = useState({});
  const [editValues, setEditValues] = useState({});
  const [updating, setUpdating] = useState({});
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // Fetch user profile from backend
  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await getProfile();
      if (!response.success) {
        toast.error(response.message || 'Failed to fetch profile'); 
        return;
      }
      
      
      if (response.success) {
        setUser(response.user);
        setEditValues({
          name: response.user.name,
          email: response.user.email,
          phone: response.user.phone,
          address: response.user.address
        });
      } else {
        toast.error(response.message || 'Failed to fetch profile');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  // Update field
  const updateField = async (field, value) => {
    setUpdating(prev => ({ ...prev, [field]: true }));
    
    try {
      const res = await updateProfile({ [field]: value })
      if (!res.success) {
        toast.error(res.message || 'Update failed');
        return
      }
        setEditMode(prev => ({ ...prev, [field]: false }));
        toast.success(`${field.charAt(0).toUpperCase() + field.slice(1)} updated successfully`);
        fetchUserProfile(); 
        
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Update failed');
    } finally {
      setUpdating(prev => ({ ...prev, [field]: false }));
    }
  };

  // Update password
  const updatePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setUpdating(prev => ({ ...prev, password: true }));
    
    try {
      const response = await changePassword(passwordData)
      
      const data = response;
      
      if (data) {
        toast.success('Password updated successfully');
        setShowPasswordModal(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        toast.error(data.message || 'Password update failed');
      }
    } catch (error) {
      console.error('Password update error:', error);
      toast.error(error.message);
    } finally {
      setUpdating(prev => ({ ...prev, password: false }));
    }
  };

  // Update profile image
  const updateProfileImage = async (file) => {
   
    setUpdating(prev => ({ ...prev, profile: true }));
    
    try {
      const response = await updateProfile({image:file});    
      if (response.success) {
        toast.success('Profile image updated successfully');
        fetchUserProfile();
      } else {
        toast.error(data.message || 'Image update failed');
      }
    } catch (error) {
      console.error('Image update error:', error);
      toast.error('Image update failed');
    } finally {
      setUpdating(prev => ({ ...prev, profile: false }));
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const response = await logoutStaff();
      if (!response.success) {
        toast.error(response.message || 'Logout failed');
        return;
      }
      dispatch(logout());
      toast.success(response.message || 'Logged out successfully');
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'super admin':
        return <Crown className="w-5 h-5 text-yellow-600" />;
      case 'admin':
        return <Shield className="w-5 h-5 text-blue-600" />;
      case 'employee':
        return <UserCheck className="w-5 h-5 text-green-600" />;
      default:
        return <User className="w-5 h-5 text-gray-500" />;
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'super admin':
        return 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 border-yellow-300';
      case 'admin':
        return 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 border-blue-300';
      case 'employee':
        return 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border-green-300';
      default:
        return 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border-gray-300';
    }
  };

  const getPermissionColor = (permission) => {
    const colors = {
      'sales': 'bg-purple-100 text-purple-800 border-purple-200',
      'support': 'bg-orange-100 text-orange-800 border-orange-200',
      'inventory': 'bg-indigo-100 text-indigo-800 border-indigo-200',
      'analytics': 'bg-pink-100 text-pink-800 border-pink-200',
      'management': 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[permission] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl p-12 w-full max-w-md">
          <div className="animate-pulse space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-20 h-20 bg-gray-300 rounded-full"></div>
              <div className="space-y-3">
                <div className="h-6 bg-gray-300 rounded w-40"></div>
                <div className="h-4 bg-gray-300 rounded w-32"></div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="h-4 bg-gray-300 rounded"></div>
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              <div className="h-4 bg-gray-300 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center bg-white p-12 rounded-2xl shadow-2xl">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Unable to load profile</h3>
          <p className="text-gray-600 mb-6">Please try refreshing the page</p>
          <button 
            onClick={fetchUserProfile}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

 

  return (
    <div className="min-h-screen ">
      <div className="max-w-full mx-auto ">
        {/* Main Profile Card */}
        <div className="bg-white rounded-3xl overflow-hidden border border-gray-100">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 px-8 py-16 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="absolute top-6 right-6 z-10">
              <button 
                onClick={() => setShowPasswordModal(true)}
                className="p-3 hover:bg-white/20 rounded-xl transition-all duration-200 backdrop-blur-sm"
              >
                <Settings className="w-6 h-6" />
              </button>
            </div>
            
            <div className="relative z-10 flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8">
              {/* Avatar */}
              <div className="relative group">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white/30 shadow-2xl">
                  {user.profile?.url ? (
                    <img 
                      src={user.profile.url} 
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                      <User className="w-16 h-16 text-white" />
                    </div>
                  )}
                </div>
                <label className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <Camera className="w-8 h-8 text-white" />
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden"
                    onChange={(e) => e.target.files[0] && updateProfileImage(e.target.files[0])}
                  />
                </label>
                {updating.profile && (
                  <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              
              {/* User Info */}
              <div className="text-center md:text-left">
                <h1 className="text-4xl font-bold mb-3">{user.name}</h1>
                <div className="flex items-center justify-center md:justify-start space-x-2 mb-4">
                  <Mail className="w-5 h-5" />
                  <span className="text-blue-100 text-lg">{user.email}</span>
                </div>
                <div className={`inline-flex items-center space-x-3 px-4 py-2 rounded-full border-2 ${getRoleBadgeColor(user.role)} bg-white/95 backdrop-blur-sm`}>
                  {getRoleIcon(user.role)}
                  <span className="font-semibold capitalize text-lg">{user.role}</span>
                </div>
                <div className="flex items-center justify-center md:justify-start space-x-4 mt-4">
                  <div className="flex items-center space-x-1">
                    {user.isVerified ? (
                      <CheckCircle className="w-5 h-5 text-green-300" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-300" />
                    )}
                    <span className="text-sm">Verified</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    {user.isactive ? (
                      <CheckCircle className="w-5 h-5 text-green-300" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-300" />
                    )}
                    <span className="text-sm">Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-8">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Personal Information */}
              <div className="lg:col-span-2 space-y-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                    <User className="w-6 h-6 mr-3 text-gray-600" />
                    Personal Information
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Name Field */}
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                      <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Full Name</label>
                      {editMode.name ? (
                        <div className="mt-2 flex items-center space-x-2">
                          <input
                            type="text"
                            value={editValues.name}
                            onChange={(e) => setEditValues(prev => ({ ...prev, name: e.target.value }))}
                            className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <button
                            onClick={() => updateField('name', editValues.name)}
                            disabled={updating.name}
                            className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                          >
                            {updating.name ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Save className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => setEditMode(prev => ({ ...prev, name: false }))}
                            className="p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2 flex items-center justify-between">
                          <p className="text-lg font-medium text-gray-900">{user.name}</p>
                          <button
                            onClick={() => setEditMode(prev => ({ ...prev, name: true }))}
                            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Email Field */}
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                      <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Email Address</label>
                      {editMode.email ? (
                        <div className="mt-2 flex items-center space-x-2">
                          <input
                            type="email"
                            value={editValues.email}
                            onChange={(e) => setEditValues(prev => ({ ...prev, email: e.target.value }))}
                            className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <button
                            onClick={() => updateField('email', editValues.email)}
                            disabled={updating.email}
                            className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                          >
                            {updating.email ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Save className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => setEditMode(prev => ({ ...prev, email: false }))}
                            className="p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2 flex items-center justify-between">
                          <p className="text-lg font-medium text-gray-900">{user.email}</p>
                          {
                            user.role !== 'employee' && 
                            <button
                            onClick={() => setEditMode(prev => ({ ...prev, email: true }))}
                            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          }
                          
                        </div>
                      )}
                    </div>

                    {/* Phone Field */}
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                      <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Phone Number</label>
                      {editMode.phone ? (
                        <div className="mt-2 flex items-center space-x-2">
                          <input
                            type="tel"
                            value={editValues.phone}
                            onChange={(e) => setEditValues(prev => ({ ...prev, phone: e.target.value }))}
                            className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <button
                            onClick={() => updateField('phone', editValues.phone)}
                            disabled={updating.phone}
                            className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                          >
                            {updating.phone ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Save className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => setEditMode(prev => ({ ...prev, phone: false }))}
                            className="p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2 flex items-center justify-between">
                          <p className="text-lg font-medium text-gray-900 flex items-center">
                            <Phone className="w-4 h-4 mr-2 text-gray-500" />
                            {user.phone}
                          </p>
                          {
                            user.role !== 'employee' && <button
                            onClick={() => setEditMode(prev => ({ ...prev, phone: true }))}
                            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          }
                          
                        </div>
                      )}
                    </div>

                    {/* Address Field */}
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                      <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Address</label>
                      {editMode.address ? (
                        <div className="mt-2 flex items-center space-x-2">
                          <input
                            type="text"
                            value={editValues.address}
                            onChange={(e) => setEditValues(prev => ({ ...prev, address: e.target.value }))}
                            className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <button
                            onClick={() => updateField('address', editValues.address)}
                            disabled={updating.address}
                            className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                          >
                            {updating.address ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Save className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => setEditMode(prev => ({ ...prev, address: false }))}
                            className="p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2 flex items-center justify-between">
                          <p className="text-lg font-medium text-gray-900 flex items-center">
                            <MapPin className="w-4 h-4 mr-2 text-gray-500" />
                            {user.address}
                          </p>
                          <button
                            onClick={() => setEditMode(prev => ({ ...prev, address: true }))}
                            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-8">
                {/* Account Status */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl p-6 border border-blue-200">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Account Status</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">User ID</span>
                      <span className="font-mono text-sm bg-white px-2 py-1 rounded">{user._id}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Member Since</span>
                      <span className="text-sm flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Last Updated</span>
                      <span className="text-sm">{new Date(user.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {/* Permissions */}
               {user.role === 'employee' &&
                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <Key className="w-5 h-5 mr-2 text-gray-600" />
                    Permissions
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-3">
                      {getRoleIcon(user.role)}
                      <span className="font-semibold capitalize">{user.role}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {user?.permission.map((permission, index) => (
                        <span
                          key={index}
                          className={`px-3 py-1 rounded-full text-sm font-medium border ${getPermissionColor(permission)}`}
                        >
                          {permission?.charAt(0).toUpperCase() + permission?.slice(1)}
                        </span>
                      ))}
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
                      <p className="text-sm text-blue-800">
                        You have access to <strong>{user.permission.length}</strong> system modules as an <strong>{user.role}</strong>.
                      </p>
                    </div>
                  </div>
                </div>
                }

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg"
                  >
                    <Lock className="w-5 h-5" />
                    <span>Change Password</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-red-400 disabled:to-red-500 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg"
                  >
                    <LogOut className={`w-5 h-5 ${isLoggingOut ? 'animate-spin' : ''}`} />
                    <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Password Update Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                  <Lock className="w-6 h-6 mr-2 text-blue-600" />
                  Change Password
                </h3>
                <button
                  onClick={() => setShowPasswordModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Current Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.current ? "text" : "password"}
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                    className="w-full p-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? "text" : "password"}
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                    className="w-full p-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? "text" : "password"}
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className="w-full p-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Confirm your new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Password Requirements */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800 font-medium mb-2">Password Requirements:</p>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li className="flex items-center">
                    <CheckCircle className={`w-4 h-4 mr-2 ${passwordData.newPassword.length >= 6 ? 'text-green-600' : 'text-gray-400'}`} />
                    At least 6 characters long
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className={`w-4 h-4 mr-2 ${passwordData.newPassword === passwordData.confirmPassword && passwordData.confirmPassword ? 'text-green-600' : 'text-gray-400'}`} />
                    Passwords match
                  </li>
                </ul>
              </div>
            </div>

            <div className="p-6 bg-gray-50 rounded-b-2xl flex space-x-3">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-3 px-4 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={updatePassword}
                disabled={updating.password || !passwordData.currentPassword || !passwordData.newPassword || passwordData.newPassword !== passwordData.confirmPassword}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                {updating.password ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Update Password</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileComponent;