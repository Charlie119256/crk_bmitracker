'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Mail, ArrowLeft, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function UnverifiedPage() {
  const [email, setEmail] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [resendCount, setResendCount] = useState(0);
  const [lastResendTime, setLastResendTime] = useState(null);
  const { user, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Get email from URL params or user context
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setEmail(emailParam);
    } else if (user?.email) {
      setEmail(user.email);
    }
    
  }, [searchParams, user]);

  const handleResendVerification = async () => {
    if (!email) {
      toast.error('Email address is required');
      return;
    }

    // Check rate limiting (max 3 resends per 5 minutes)
    const now = Date.now();
    if (lastResendTime && (now - lastResendTime) < 5 * 60 * 1000 && resendCount >= 3) {
      toast.error('Too many resend attempts. Please wait 5 minutes before trying again.');
      return;
    }

    setIsResending(true);
    try {
      const response = await axios.post('http://localhost:5001/api/auth/resend-verification', {
        email
      });

      if (response.data.success) {
        setResendCount(prev => prev + 1);
        setLastResendTime(now);
        toast.success('Verification email sent! Check your inbox.');
      } else {
        toast.error(response.data.message || 'Failed to resend verification email');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resend verification email';
      toast.error(message);
    } finally {
      setIsResending(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/auth/login');
  };

  const canResend = !lastResendTime || (Date.now() - lastResendTime) > 5 * 60 * 1000 || resendCount < 3;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-accent-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mb-4">
            <Mail className="w-8 h-8 text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-secondary-900 mb-2">
            Email Verification Required
          </h1>
          <p className="text-secondary-600">
            Please verify your email address to continue using CRK BMI Tracker
          </p>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Mail className="w-6 h-6 text-yellow-600" />
            </div>
            <h2 className="text-lg font-semibold text-secondary-900 mb-2">
              Check Your Email
            </h2>
            <p className="text-secondary-600 text-sm">
              We've sent a verification link to:
            </p>
            <p className="font-medium text-primary-600 mt-1">
              {email || 'your email address'}
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">Next Steps:</h3>
              <ol className="text-sm text-blue-800 space-y-1">
                <li>1. Check your email inbox (and spam folder)</li>
                <li>2. Click the verification link in the email</li>
                <li>3. Return here and try logging in again</li>
              </ol>
            </div>

            <button
              onClick={handleResendVerification}
              disabled={!canResend || isResending}
              className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors ${
                canResend && !isResending
                  ? 'bg-primary-600 text-white hover:bg-primary-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isResending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4" />
                  Resend Verification Email
                </>
              )}
            </button>

            {!canResend && (
              <p className="text-xs text-gray-500 text-center">
                Too many resend attempts. Please wait 5 minutes before trying again.
              </p>
            )}

            {resendCount > 0 && (
              <p className="text-xs text-gray-500 text-center">
                Resend attempts: {resendCount}/3
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Link
            href="/auth/login"
            className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-secondary-300 text-secondary-700 rounded-lg font-medium hover:bg-secondary-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Login
          </Link>

          <button
            onClick={handleLogout}
            className="w-full text-center text-sm text-secondary-500 hover:text-secondary-700 transition-colors"
          >
            Use a different account
          </button>
        </div>

        {/* Help Text */}
        <div className="mt-6 text-center">
          <p className="text-xs text-secondary-500">
            Didn't receive the email? Check your spam folder or contact support.
          </p>
        </div>
      </div>
    </div>
  );
}
