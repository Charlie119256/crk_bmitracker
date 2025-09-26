'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout/Layout';
import { 
  User, 
  Save, 
  Lock, 
  Eye, 
  EyeOff,
  Calendar,
  Mail,
  Phone
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors },
    reset: resetProfile,
  } = useForm({
    defaultValues: {
      first_name: '',
      middle_name: '',
      last_name: '',
      suffix: '',
      email: '',
      gender: '',
      dob: '',
    }
  });

  // Reset form when user data is available
  useEffect(() => {
    if (user) {
      // Format DOB for HTML date input (YYYY-MM-DD)
      const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';
        return date.toISOString().split('T')[0];
      };

      resetProfile({
        first_name: user.first_name || '',
        middle_name: user.middle_name || '',
        last_name: user.last_name || '',
        suffix: user.suffix || '',
        email: user.email || '',
        gender: user.gender || '',
        dob: formatDateForInput(user.dob),
      });
    }
  }, [user, resetProfile]);

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
    reset: resetPassword,
    watch,
  } = useForm();

  const {
    register: registerEmail,
    handleSubmit: handleSubmitEmail,
    formState: { errors: emailErrors },
    reset: resetEmail,
  } = useForm();

  const newPassword = watch('new_password');

  const onSubmitProfile = async (data) => {
    setIsLoading(true);
    try {
      const response = await axios.put('http://localhost:5001/api/user/profile', data);
      if (response.data.success) {
        updateUser(response.data.data.user);
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update profile';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmitPassword = async (data) => {
    setIsLoading(true);
    try {
      const response = await axios.put('http://localhost:5001/api/user/change-password', data);
      if (response.data.success) {
        toast.success('Password changed successfully!');
        setIsChangingPassword(false);
        resetPassword();
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to change password';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Reset form to current user data when canceling edit
      resetProfile({
        first_name: user?.first_name || '',
        middle_name: user?.middle_name || '',
        last_name: user?.last_name || '',
        suffix: user?.suffix || '',
        email: user?.email || '',
        gender: user?.gender || '',
        dob: user?.dob || '',
      });
    }
    setIsEditing(!isEditing);
  };

  const handlePasswordToggle = () => {
    if (isChangingPassword) {
      resetPassword();
    }
    setIsChangingPassword(!isChangingPassword);
  };

  const handleEmailToggle = () => {
    if (isChangingEmail) {
      resetEmail();
    }
    setIsChangingEmail(!isChangingEmail);
  };

  const onSubmitEmail = async (data) => {
    setIsLoading(true);
    try {
      const response = await axios.put('http://localhost:5001/api/user/change-email', {
        newEmail: data.newEmail
      });

      if (response.data.success) {
        toast.success('Email changed successfully! Please verify your new email address.');
        updateUser(response.data.data.user);
        setIsChangingEmail(false);
        resetEmail();
      } else {
        toast.error('Failed to change email');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to change email';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-primary-100 rounded-full">
                <User className="h-6 w-6 sm:h-8 sm:w-8 text-primary-500" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-secondary-950">Profile Settings</h1>
                <p className="text-sm sm:text-base text-secondary-600">
                  Manage your personal information and account settings
                </p>
              </div>
            </div>
            <button
              onClick={handleEditToggle}
              className="btn-outline w-full sm:w-auto"
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>
        </div>

        {/* Profile Information */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
          <h2 className="text-lg sm:text-xl font-semibold text-secondary-950 mb-4 sm:mb-6">Personal Information</h2>
          
          {isEditing ? (
            <>
              {/* Name Formatting Info */}
              <div className="bg-accent-50 border border-accent-200 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                <div className="flex items-start space-x-3">
                  <User className="h-4 w-4 sm:h-5 sm:w-5 text-primary-500 mt-0.5" />
                  <div>
                  <p className="text-xs sm:text-sm font-medium text-secondary-700">Auto-Capitalization</p>
                  <p className="text-xs text-secondary-600 mt-1">
                    First letter of each name will be automatically capitalized as you type.
                  </p>
                  </div>
                </div>
              </div>
            <form onSubmit={handleSubmitProfile(onSubmitProfile)} className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {/* First Name */}
                <div>
                  <label htmlFor="first_name" className="form-label">
                    First Name *
                  </label>
                  <input
                    {...registerProfile('first_name', { required: 'First name is required' })}
                    type="text"
                    id="first_name"
                    className="form-input"
                    onInput={(e) => {
                      const value = e.target.value;
                      if (value.length > 0) {
                        e.target.value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                      }
                    }}
                  />
                  {profileErrors.first_name && (
                    <p className="form-error">{profileErrors.first_name.message}</p>
                  )}
                </div>

                {/* Middle Name */}
                <div>
                  <label htmlFor="middle_name" className="form-label">
                    Middle Name
                  </label>
                  <input
                    {...registerProfile('middle_name')}
                    type="text"
                    id="middle_name"
                    className="form-input"
                    onInput={(e) => {
                      const value = e.target.value;
                      if (value.length > 0) {
                        e.target.value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                      }
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {/* Last Name */}
                <div>
                  <label htmlFor="last_name" className="form-label">
                    Last Name *
                  </label>
                  <input
                    {...registerProfile('last_name', { required: 'Last name is required' })}
                    type="text"
                    id="last_name"
                    className="form-input"
                    onInput={(e) => {
                      const value = e.target.value;
                      if (value.length > 0) {
                        e.target.value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                      }
                    }}
                  />
                  {profileErrors.last_name && (
                    <p className="form-error">{profileErrors.last_name.message}</p>
                  )}
                </div>

                {/* Suffix */}
                <div>
                  <label htmlFor="suffix" className="form-label">
                    Suffix
                  </label>
                  <input
                    {...registerProfile('suffix')}
                    type="text"
                    id="suffix"
                    className="form-input"
                    placeholder="Jr, Sr, III, etc."
                    onInput={(e) => {
                      const value = e.target.value;
                      if (value.length > 0) {
                        e.target.value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                      }
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {/* Email */}
                <div>
                  <label htmlFor="email" className="form-label">
                    Email *
                  </label>
                  <input
                    {...registerProfile('email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    type="email"
                    id="email"
                    className="form-input"
                  />
                  {profileErrors.email && (
                    <p className="form-error">{profileErrors.email.message}</p>
                  )}
                </div>

                {/* Gender */}
                <div>
                  <label htmlFor="gender" className="form-label">
                    Gender *
                  </label>
                  <select
                    {...registerProfile('gender', { required: 'Gender is required' })}
                    id="gender"
                    className="form-input"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                  {profileErrors.gender && (
                    <p className="form-error">{profileErrors.gender.message}</p>
                  )}
                </div>
              </div>

              {/* Date of Birth */}
              <div>
                <label htmlFor="dob" className="form-label">
                  Date of Birth *
                </label>
                <input
                  {...registerProfile('dob', { required: 'Date of birth is required' })}
                  type="date"
                  id="dob"
                  className="form-input"
                />
                {profileErrors.dob && (
                  <p className="form-error">{profileErrors.dob.message}</p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4">
                <button
                  type="button"
                  onClick={handleEditToggle}
                  className="btn-outline w-full sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full sm:w-auto"
                >
                  {isLoading ? (
                    <>
                      <div className="spinner h-5 w-5 mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-5 w-5 mr-2" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
            </>
          ) : (
            <div className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-secondary-500" />
                  <div>
                    <p className="text-sm font-medium text-secondary-600">Full Name</p>
                    <p className="text-lg text-secondary-950">
                      {user?.first_name} {user?.middle_name} {user?.last_name} {user?.suffix}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-secondary-500" />
                  <div>
                    <p className="text-sm font-medium text-secondary-600">Email</p>
                    <p className="text-lg text-secondary-950">{user?.email}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-secondary-500" />
                  <div>
                    <p className="text-sm font-medium text-secondary-600">Gender</p>
                    <p className="text-lg text-secondary-950">{user?.gender}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-secondary-500" />
                  <div>
                    <p className="text-sm font-medium text-secondary-600">Date of Birth</p>
                    <p className="text-lg text-secondary-950">
                      {user?.dob ? new Date(user.dob).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-secondary-500" />
                  <div>
                    <p className="text-sm font-medium text-secondary-600">Age</p>
                    <p className="text-lg text-secondary-950">{user?.age} years</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-secondary-500" />
                  <div>
                    <p className="text-sm font-medium text-secondary-600">Age Group</p>
                    <p className="text-lg text-secondary-950 capitalize">{user?.age_group}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Email Change */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 mb-4 sm:mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-secondary-950">Email Settings</h2>
              <p className="text-sm text-secondary-600 mt-1">
                {user?.canChangeEmail ? 'You can change your email once' : 'Email change limit reached'}
              </p>
            </div>
            {user?.canChangeEmail && (
              <button
                onClick={handleEmailToggle}
                className="btn-outline w-full sm:w-auto"
              >
                {isChangingEmail ? 'Cancel' : 'Change Email'}
              </button>
            )}
          </div>

          {isChangingEmail ? (
            <form onSubmit={handleSubmitEmail(onSubmitEmail)} className="space-y-4 sm:space-y-6">
              <div>
                <label htmlFor="newEmail" className="block text-sm font-medium text-secondary-700 mb-1">
                  New Email Address
                </label>
                <input
                  {...registerEmail('newEmail', {
                    required: 'New email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                  type="email"
                  id="newEmail"
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter new email address"
                />
                {emailErrors.newEmail && (
                  <p className="mt-1 text-sm text-red-600">{emailErrors.newEmail.message}</p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary flex-1 flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Changing...
                    </>
                  ) : (
                    <>
                      <Mail className="h-5 w-5 mr-2" />
                      Change Email
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm font-medium text-secondary-700">Current Email:</span>
                <span className="text-sm text-secondary-600">{user?.email}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm font-medium text-secondary-700">Email Verified:</span>
                <span className={`text-sm ${user?.email_verified ? 'text-green-600' : 'text-red-600'}`}>
                  {user?.email_verified ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Password Change */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold text-secondary-950">Security Settings</h2>
            <button
              onClick={handlePasswordToggle}
              className="btn-outline w-full sm:w-auto"
            >
              {isChangingPassword ? 'Cancel' : 'Change Password'}
            </button>
          </div>

          {isChangingPassword ? (
            <form onSubmit={handleSubmitPassword(onSubmitPassword)} className="space-y-4 sm:space-y-6">
              <div>
                <label htmlFor="current_password" className="form-label">
                  Current Password *
                </label>
                <div className="relative">
                  <input
                    {...registerPassword('current_password', { required: 'Current password is required' })}
                    type={showCurrentPassword ? 'text' : 'password'}
                    id="current_password"
                    className="form-input pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                  >
                    {showCurrentPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {passwordErrors.current_password && (
                  <p className="form-error">{passwordErrors.current_password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="new_password" className="form-label">
                  New Password *
                </label>
                <div className="relative">
                  <input
                    {...registerPassword('new_password', { 
                      required: 'New password is required',
                      minLength: { value: 6, message: 'Password must be at least 6 characters' },
                      pattern: {
                        value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                        message: 'Password must contain uppercase, lowercase, and number'
                      }
                    })}
                    type={showNewPassword ? 'text' : 'password'}
                    id="new_password"
                    className="form-input pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                  >
                    {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {passwordErrors.new_password && (
                  <p className="form-error">{passwordErrors.new_password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="confirm_password" className="form-label">
                  Confirm New Password *
                </label>
                <input
                  {...registerPassword('confirm_password', { 
                    required: 'Please confirm your new password',
                    validate: value => value === newPassword || 'Passwords do not match'
                  })}
                  type="password"
                  id="confirm_password"
                  className="form-input"
                />
                {passwordErrors.confirm_password && (
                  <p className="form-error">{passwordErrors.confirm_password.message}</p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4">
                <button
                  type="button"
                  onClick={handlePasswordToggle}
                  className="btn-outline w-full sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full sm:w-auto"
                >
                  {isLoading ? (
                    <>
                      <div className="spinner h-5 w-5 mr-2"></div>
                      Changing...
                    </>
                  ) : (
                    <>
                      <Lock className="h-5 w-5 mr-2" />
                      Change Password
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center space-x-3">
              <Lock className="h-5 w-5 text-secondary-500" />
              <div>
                <p className="text-sm font-medium text-secondary-600">Password</p>
                <p className="text-lg text-secondary-950">••••••••</p>
              </div>
            </div>
          )}
        </div>

        {/* Account Information */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
          <h2 className="text-lg sm:text-xl font-semibold text-secondary-950 mb-4 sm:mb-6">Account Information</h2>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-accent-200 space-y-1 sm:space-y-0">
              <div>
                <p className="font-medium text-secondary-950">Username</p>
                <p className="text-sm text-secondary-600">Used for login</p>
              </div>
              <p className="text-secondary-700 text-sm sm:text-base">{user?.username}</p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b border-accent-200 space-y-1 sm:space-y-0">
              <div>
                <p className="font-medium text-secondary-950">Member Since</p>
                <p className="text-sm text-secondary-600">Account creation date</p>
              </div>
              <p className="text-secondary-700 text-sm sm:text-base">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 space-y-1 sm:space-y-0">
              <div>
                <p className="font-medium text-secondary-950">Last Updated</p>
                <p className="text-sm text-secondary-600">Profile last modified</p>
              </div>
              <p className="text-secondary-700 text-sm sm:text-base">
                {user?.updated_at ? new Date(user.updated_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
