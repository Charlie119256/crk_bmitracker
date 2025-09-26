'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout/Layout';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import { 
  Settings, 
  Trash2, 
  AlertTriangle,
  User,
  Shield,
  Database
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      toast.error('Please enter your password to confirm account deletion');
      return;
    }

    setIsDeleting(true);
    try {
      const response = await axios.delete('http://localhost:5001/api/user/account', {
        data: { password: deletePassword }
      });
      
      if (response.data.success) {
        toast.success('Account deleted successfully');
        logout();
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete account';
      toast.error(message);
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
      setShowPasswordConfirm(false);
      setDeletePassword('');
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = () => {
    setShowDeleteConfirm(false);
    setShowPasswordConfirm(true);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 animate-fade-in-up">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-primary-100 rounded-full">
              <Settings className="h-8 w-8 text-primary-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-secondary-950">Settings</h1>
              <p className="text-secondary-600">
                Manage your account settings and preferences
              </p>
            </div>
          </div>
        </div>

        {/* Account Settings */}
        <div className="bg-white rounded-lg shadow-sm p-6 animate-fade-in-up">
          <h2 className="text-xl font-semibold text-secondary-950 mb-6">Account Settings</h2>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 border border-accent-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-secondary-500" />
                <div>
                  <p className="font-medium text-secondary-950">Profile Information</p>
                  <p className="text-sm text-secondary-600">Update your personal details</p>
                </div>
              </div>
              <a href="/profile" className="btn-outline">
                Manage Profile
              </a>
            </div>

            <div className="flex items-center justify-between p-4 border border-accent-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <Shield className="h-5 w-5 text-secondary-500" />
                <div>
                  <p className="font-medium text-secondary-950">Security</p>
                  <p className="text-sm text-secondary-600">Change password and security settings</p>
                </div>
              </div>
              <a href="/profile" className="btn-outline">
                Security Settings
              </a>
            </div>

            <div className="flex items-center justify-between p-4 border border-accent-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <Database className="h-5 w-5 text-secondary-500" />
                <div>
                  <p className="font-medium text-secondary-950">Data Management</p>
                  <p className="text-sm text-secondary-600">View and manage your BMI data</p>
                </div>
              </div>
              <a href="/bmi/history" className="btn-outline">
                View Data
              </a>
            </div>
          </div>
        </div>

        {/* App Information */}
        <div className="bg-white rounded-lg shadow-sm p-6 animate-fade-in-up">
          <h2 className="text-xl font-semibold text-secondary-950 mb-6">Application Information</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-accent-200">
              <div>
                <p className="font-medium text-secondary-950">App Version</p>
                <p className="text-sm text-secondary-600">Current application version</p>
              </div>
              <p className="text-secondary-700">1.0.0</p>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-accent-200">
              <div>
                <p className="font-medium text-secondary-950">BMI Calculation Method</p>
                <p className="text-sm text-secondary-600">How BMI is calculated and interpreted</p>
              </div>
              <p className="text-secondary-700">Age-Appropriate</p>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-accent-200">
              <div>
                <p className="font-medium text-secondary-950">Supported Age Range</p>
                <p className="text-sm text-secondary-600">Age range for BMI tracking</p>
              </div>
              <p className="text-secondary-700">2 - 120 years</p>
            </div>

            <div className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium text-secondary-950">Data Storage</p>
                <p className="text-sm text-secondary-600">Where your data is stored</p>
              </div>
              <p className="text-secondary-700">Secure Database</p>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-white rounded-lg shadow-sm p-6 animate-fade-in-up border-l-4 border-red-500">
          <h2 className="text-xl font-semibold text-red-600 mb-6">Danger Zone</h2>
          
          <div className="space-y-4">
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-medium text-red-800">Delete Account</h3>
                  <p className="text-sm text-red-600 mt-1">
                    Permanently delete your account and all associated data. This action cannot be undone.
                  </p>
                  
                  <button
                    onClick={handleDeleteClick}
                    className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <Trash2 className="h-4 w-4 inline mr-2" />
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Help & Support */}
        <div className="bg-white rounded-lg shadow-sm p-6 animate-fade-in-up">
          <h2 className="text-xl font-semibold text-secondary-950 mb-6">Help & Support</h2>
          
          <div className="space-y-4">
            <div className="p-4 bg-accent-100 rounded-lg">
              <h3 className="font-medium text-secondary-950 mb-2">BMI Categories</h3>
              <p className="text-sm text-secondary-700 mb-3">
                {user?.age_group === 'child' 
                  ? 'For children and teens (2-17 years), BMI is interpreted using age and gender-specific percentiles from CDC growth charts.'
                  : 'For adults (18+ years), BMI is interpreted using standard cutoff values.'
                }
              </p>
              <div className="text-xs text-secondary-600">
                <p><strong>Children:</strong> Underweight (below 5th percentile), Healthy weight (5th-85th percentile), Overweight (85th-95th percentile), Obese (95th percentile+)</p>
                <p><strong>Adults:</strong> Underweight (below 18.5), Normal weight (18.5-24.9), Overweight (25.0-29.9), Obese (30.0+)</p>
              </div>
            </div>

            <div className="p-4 bg-primary-100 rounded-lg">
              <h3 className="font-medium text-primary-700 mb-2">Data Privacy</h3>
              <p className="text-sm text-primary-600">
                Your personal health data is stored securely and is only accessible to you. 
                We use industry-standard encryption and security measures to protect your information.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Account Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Account"
        message="Are you sure you want to permanently delete your account? This action cannot be undone and will remove all your BMI data and profile information."
        confirmText="Yes, Delete Account"
        cancelText="Cancel"
        type="danger"
      />

      {/* Password Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showPasswordConfirm}
        onClose={() => {
          setShowPasswordConfirm(false);
          setDeletePassword('');
        }}
        onConfirm={handleDeleteAccount}
        title="Confirm Account Deletion"
        message={
          <div className="space-y-3">
            <p>To confirm account deletion, please enter your password:</p>
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Enter your password"
              autoFocus
            />
          </div>
        }
        confirmText="Delete Account"
        cancelText="Cancel"
        type="danger"
        isLoading={isDeleting}
      />
    </Layout>
  );
}
