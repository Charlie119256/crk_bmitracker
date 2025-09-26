'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';
import { Activity, Eye, EyeOff, Calendar, User } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password');

  const onSubmit = async (data) => {
    setIsLoading(true);
    const result = await registerUser(data);
    setIsLoading(false);
    
    if (result.success) {
      // Show email verification message instead of redirecting
      // The user will need to verify their email before they can login
      router.push('/auth/verify-email?email=' + encodeURIComponent(data.email));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Logo */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="flex items-center justify-center space-x-2 mb-3 sm:mb-4">
            <Activity className="h-8 w-8 sm:h-12 sm:w-12 text-white" />
            <span className="text-xl sm:text-3xl font-bold text-white">CRK BMI Tracker</span>
          </div>
          <p className="text-primary-100 text-sm sm:text-base">Start your health journey today</p>
        </div>

        {/* Register Form */}
        <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-bold text-secondary-950 mb-4 sm:mb-6 text-center">
            Create Your Account
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
            {/* Personal Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* First Name */}
              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-secondary-700 mb-2">
                  First Name *
                </label>
                <input
                  {...register('first_name', { required: 'First name is required' })}
                  type="text"
                  id="first_name"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-accent-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors text-sm sm:text-base"
                  placeholder="Enter your first name"
                  onInput={(e) => {
                    const value = e.target.value;
                    if (value.length > 0) {
                      e.target.value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                    }
                  }}
                />
                {errors.first_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.first_name.message}</p>
                )}
              </div>

              {/* Middle Name */}
              <div>
                <label htmlFor="middle_name" className="block text-sm font-medium text-secondary-700 mb-2">
                  Middle Name
                </label>
                <input
                  {...register('middle_name')}
                  type="text"
                  id="middle_name"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-accent-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors text-sm sm:text-base"
                  placeholder="Enter your middle name (optional)"
                  onInput={(e) => {
                    const value = e.target.value;
                    if (value.length > 0) {
                      e.target.value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                    }
                  }}
                />
              </div>
            </div>

            {/* Last Name and Suffix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Last Name */}
              <div>
                <label htmlFor="last_name" className="block text-sm font-medium text-secondary-700 mb-2">
                  Last Name *
                </label>
                <input
                  {...register('last_name', { required: 'Last name is required' })}
                  type="text"
                  id="last_name"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-accent-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors text-sm sm:text-base"
                  placeholder="Enter your last name"
                  onInput={(e) => {
                    const value = e.target.value;
                    if (value.length > 0) {
                      e.target.value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                    }
                  }}
                />
                {errors.last_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.last_name.message}</p>
                )}
              </div>

              {/* Suffix */}
              <div>
                <label htmlFor="suffix" className="block text-sm font-medium text-secondary-700 mb-2">
                  Suffix
                </label>
                <input
                  {...register('suffix')}
                  type="text"
                  id="suffix"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-accent-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors text-sm sm:text-base"
                  placeholder="Jr, Sr, III, etc. (optional)"
                  onInput={(e) => {
                    const value = e.target.value;
                    if (value.length > 0) {
                      e.target.value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                    }
                  }}
                />
              </div>
            </div>

            {/* Account Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Username */}
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-secondary-700 mb-2">
                  Username *
                </label>
                <input
                  {...register('username', { 
                    required: 'Username is required',
                    minLength: { value: 3, message: 'Username must be at least 3 characters' }
                  })}
                  type="text"
                  id="username"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-accent-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors text-sm sm:text-base"
                  placeholder="Choose a username"
                />
                {errors.username && (
                  <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-secondary-700 mb-2">
                  Email *
                </label>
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
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-accent-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors text-sm sm:text-base"
                  placeholder="Enter your email"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-secondary-700 mb-2">
                Password *
              </label>
              <div className="relative">
                <input
                  {...register('password', { 
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' },
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                      message: 'Password must contain uppercase, lowercase, and number'
                    }
                  })}
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 pr-10 sm:pr-12 border border-accent-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors text-sm sm:text-base"
                  placeholder="Create a strong password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 sm:right-3 top-1/2 transform -translate-y-1/2 text-secondary-400 hover:text-secondary-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* Personal Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Gender */}
              <div>
                <label htmlFor="gender" className="block text-sm font-medium text-secondary-700 mb-2">
                  Gender *
                </label>
                <select
                  {...register('gender', { required: 'Gender is required' })}
                  id="gender"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-accent-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors text-sm sm:text-base"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                {errors.gender && (
                  <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>
                )}
              </div>

              {/* Date of Birth */}
              <div>
                <label htmlFor="dob" className="block text-sm font-medium text-secondary-700 mb-2">
                  Date of Birth *
                </label>
                <input
                  {...register('dob', { required: 'Date of birth is required' })}
                  type="date"
                  id="dob"
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-accent-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors text-sm sm:text-base"
                />
                {errors.dob && (
                  <p className="mt-1 text-sm text-red-600">{errors.dob.message}</p>
                )}
              </div>
            </div>

            {/* Age Info */}
            <div className="bg-accent-100 p-3 sm:p-4 rounded-lg">
              <div className="flex items-start space-x-2">
                <User className="h-4 w-4 sm:h-5 sm:w-5 text-primary-500 mt-0.5" />
                <div>
                  <p className="text-xs sm:text-sm font-medium text-secondary-700">Age-Appropriate BMI Tracking</p>
                  <p className="text-xs text-secondary-600 mt-1">
                    Our system provides different BMI interpretations for children (2-17 years) and adults (18+ years) 
                    based on age and gender-specific percentiles.
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary-500 text-white py-2 sm:py-3 px-4 rounded-lg font-medium hover:bg-primary-600 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-4 sm:mt-6 text-center">
            <p className="text-secondary-600 text-sm sm:text-base">
              Already have an account?{' '}
              <Link 
                href="/auth/login" 
                className="text-primary-500 hover:text-primary-600 font-medium transition-colors"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}