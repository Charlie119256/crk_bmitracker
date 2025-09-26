'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Activity, Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [email, setEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    setEmail(data.email);
    
    try {
      const response = await axios.post('http://localhost:5001/api/auth/forgot-password', {
        email: data.email
      });

      if (response.data.success) {
        setEmailSent(true);
        toast.success('Password reset email sent successfully!');
      } else {
        toast.error('Failed to send password reset email');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send password reset email';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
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
                Check Your Email
              </h1>
              
              <p className="text-secondary-600 text-sm sm:text-base mb-6">
                We've sent a password reset link to <strong>{email}</strong>. 
                Please check your email and follow the instructions to reset your password.
              </p>

              <div className="bg-accent-50 border border-accent-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-secondary-700">
                  <strong>Didn't receive the email?</strong><br />
                  Check your spam folder or try again with a different email address.
                </p>
              </div>

              <div className="space-y-3">
                <Link
                  href="/auth/login"
                  className="block w-full bg-primary-500 hover:bg-primary-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-center"
                >
                  Back to Login
                </Link>
                
                <button
                  onClick={() => setEmailSent(false)}
                  className="block w-full bg-secondary-100 hover:bg-secondary-200 text-secondary-700 font-medium py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  Try Different Email
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-6">
            <p className="text-primary-100 text-sm">
              Need help? Contact our support team
            </p>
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

        {/* Forgot Password Form */}
        <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-secondary-800 mb-2">
              Forgot Password?
            </h1>
            <p className="text-secondary-600 text-sm sm:text-base">
              Enter your email address and we'll send you a link to reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-secondary-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-secondary-400" />
                </div>
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                  type="email"
                  id="email"
                  className="w-full pl-10 pr-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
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
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" />
                  <span>Send Reset Link</span>
                </>
              )}
            </button>
          </form>

          {/* Back to Login */}
          <div className="mt-6 text-center">
            <Link
              href="/auth/login"
              className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700 transition-colors duration-200"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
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
