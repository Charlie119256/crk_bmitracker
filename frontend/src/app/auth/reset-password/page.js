'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Activity, Eye, EyeOff, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [resetStatus, setResetStatus] = useState('pending'); // pending, success, error
  const [token, setToken] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();


  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password');

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
    } else {
      setResetStatus('error');
    }
  }, [searchParams]);

  const onSubmit = async (data) => {
    if (!token) {
      toast.error('Invalid reset token');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await axios.post('http://localhost:5001/api/auth/reset-password', {
        token,
        newPassword: data.password
      });

      if (response.data.success) {
        setResetStatus('success');
        toast.success('Password reset successfully!');
        setTimeout(() => {
          router.push('/auth/login');
        }, 2000);
      } else {
        setResetStatus('error');
        toast.error('Password reset failed');
      }
    } catch (error) {
      setResetStatus('error');
      const message = error.response?.data?.message || 'Password reset failed';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (resetStatus === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          {/* Logo */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="flex items-center justify-center space-x-2 mb-3 sm:mb-4">
              <Activity className="h-8 w-8 sm:h-12 sm:w-12 text-white" />
              <span className="text-xl sm:text-3xl font-bold text-white">CRK BMI Tracker</span>
            </div>
            <p className="text-primary-100 text-sm sm:text-base">Track your health journey with precision</p>
          </div>

          {/* Success Card */}
          <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8">
            <div className="text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              
              <h1 className="text-xl sm:text-2xl font-bold text-green-600 mb-2">
                Password Reset Successfully!
              </h1>
              
              <p className="text-secondary-600 text-sm sm:text-base mb-6">
                Your password has been successfully reset. You can now log in with your new password.
              </p>

              <Link
                href="/auth/login"
                className="block w-full bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-center"
              >
                Continue to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (resetStatus === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          {/* Logo */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="flex items-center justify-center space-x-2 mb-3 sm:mb-4">
              <Activity className="h-8 w-8 sm:h-12 sm:w-12 text-white" />
              <span className="text-xl sm:text-3xl font-bold text-white">CRK BMI Tracker</span>
            </div>
            <p className="text-primary-100 text-sm sm:text-base">Track your health journey with precision</p>
          </div>

          {/* Error Card */}
          <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8">
            <div className="text-center">
              <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              
              <h1 className="text-xl sm:text-2xl font-bold text-red-600 mb-2">
                Invalid Reset Link
              </h1>
              
              <p className="text-secondary-600 text-sm sm:text-base mb-6">
                This password reset link is invalid or has expired. Please request a new password reset link.
              </p>

              <div className="space-y-3">
                <Link
                  href="/auth/forgot-password"
                  className="block w-full bg-primary-500 hover:bg-primary-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-center"
                >
                  Request New Reset Link
                </Link>
                
                <Link
                  href="/auth/login"
                  className="block w-full bg-secondary-100 hover:bg-secondary-200 text-secondary-700 font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-center"
                >
                  Back to Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="flex items-center justify-center space-x-2 mb-3 sm:mb-4">
            <Activity className="h-8 w-8 sm:h-12 sm:w-12 text-white" />
            <span className="text-xl sm:text-3xl font-bold text-white">CRK BMI Tracker</span>
          </div>
          <p className="text-primary-100 text-sm sm:text-base">Track your health journey with precision</p>
        </div>

        {/* Reset Password Form */}
        <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-secondary-800 mb-2">
              Reset Your Password
            </h1>
            <p className="text-secondary-600 text-sm sm:text-base">
              Enter your new password below.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* New Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-secondary-700 mb-1">
                New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-secondary-400" />
                </div>
                <input
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    },
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                      message: 'Password must contain at least one lowercase letter, one uppercase letter, and one number'
                    }
                  })}
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  className="w-full pl-10 pr-10 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-secondary-400 hover:text-secondary-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-secondary-400 hover:text-secondary-600" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password Field */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-secondary-700 mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-secondary-400" />
                </div>
                <input
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: value => value === password || 'Passwords do not match'
                  })}
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  className="w-full pl-10 pr-10 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Confirm new password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-secondary-400 hover:text-secondary-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-secondary-400 hover:text-secondary-600" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-primary-300 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Resetting...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  <span>Reset Password</span>
                </>
              )}
            </button>
          </form>

          {/* Back to Login */}
          <div className="mt-6 text-center">
            <Link
              href="/auth/login"
              className="text-sm text-primary-600 hover:text-primary-700 transition-colors duration-200"
            >
              Back to Login
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-primary-100 text-sm">
            Remember your password?{' '}
            <Link href="/auth/login" className="text-white hover:text-primary-100 underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
