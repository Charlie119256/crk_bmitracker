'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Activity, Mail, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';

export default function VerifyEmailPage() {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState('pending'); // pending, success, error
  const [email, setEmail] = useState('');
  const { checkAuth } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const emailParam = searchParams.get('email');
    const tokenParam = searchParams.get('token');
    
    if (emailParam) {
      setEmail(emailParam);
    }
    
    if (tokenParam) {
      verifyEmail(tokenParam);
    }
  }, [searchParams]);

  const verifyEmail = async (token) => {
    setIsVerifying(true);
    try {
      const response = await axios.get(`http://localhost:5001/api/auth/verify-email?token=${token}`);

      if (response.data.success) {
        setVerificationStatus('success');
        toast.success('Email verified successfully!');
        // Refresh auth context to get updated user data
        setTimeout(async () => {
          try {
            await checkAuth();
            router.push('/dashboard');
          } catch (error) {
            // If checkAuth fails, still redirect to dashboard
            router.push('/dashboard');
          }
        }, 2000);
      } else {
        setVerificationStatus('error');
        toast.error('Email verification failed');
      }
    } catch (error) {
      setVerificationStatus('error');
      const message = error.response?.data?.message || 'Email verification failed';
      toast.error(message);
    } finally {
      setIsVerifying(false);
    }
  };

  const resendVerification = async () => {
    if (!email) {
      toast.error('Email address is required');
      return;
    }

    setIsResending(true);
    try {
      const response = await axios.post('http://localhost:5001/api/auth/resend-verification', {
        email
      });

      if (response.data.success) {
        toast.success('Verification email sent successfully!');
      } else {
        toast.error('Failed to resend verification email');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resend verification email';
      toast.error(message);
    } finally {
      setIsResending(false);
    }
  };

  const getStatusIcon = () => {
    switch (verificationStatus) {
      case 'success':
        return <CheckCircle className="h-16 w-16 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-16 w-16 text-red-500" />;
      default:
        return <Mail className="h-16 w-16 text-primary-500" />;
    }
  };

  const getStatusMessage = () => {
    switch (verificationStatus) {
      case 'success':
        return {
          title: 'Email Verified!',
          message: 'Your email has been successfully verified. You can now log in to your account.',
          color: 'text-green-600'
        };
      case 'error':
        return {
          title: 'Verification Failed',
          message: 'The verification link is invalid or has expired. Please request a new verification email.',
          color: 'text-red-600'
        };
      default:
        return {
          title: 'Verify Your Email',
          message: 'We\'ve sent a verification link to your email address. Please check your inbox and click the link to verify your account.',
          color: 'text-primary-600'
        };
    }
  };

  const statusInfo = getStatusMessage();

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

        {/* Verification Card */}
        <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8">
          <div className="text-center">
            {/* Status Icon */}
            <div className="flex justify-center mb-4">
              {isVerifying ? (
                <RefreshCw className="h-16 w-16 text-primary-500 animate-spin" />
              ) : (
                getStatusIcon()
              )}
            </div>

            {/* Status Message */}
            <h1 className={`text-xl sm:text-2xl font-bold mb-2 ${statusInfo.color}`}>
              {statusInfo.title}
            </h1>
            
            <p className="text-secondary-600 text-sm sm:text-base mb-6">
              {statusInfo.message}
            </p>

            {/* Email Display */}
            {email && (
              <div className="bg-accent-50 border border-accent-200 rounded-lg p-3 mb-6">
                <p className="text-sm text-secondary-700">
                  <span className="font-medium">Email:</span> {email}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              {verificationStatus === 'pending' && (
                <>
                  <button
                    onClick={resendVerification}
                    disabled={isResending || !email}
                    className="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-primary-300 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
                  >
                    {isResending ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4" />
                        <span>Resend Verification Email</span>
                      </>
                    )}
                  </button>
                  
                  <Link
                    href="/auth/login"
                    className="block w-full bg-secondary-100 hover:bg-secondary-200 text-secondary-700 font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-center"
                  >
                    Back to Login
                  </Link>
                </>
              )}

              {verificationStatus === 'error' && (
                <>
                  <button
                    onClick={resendVerification}
                    disabled={isResending || !email}
                    className="w-full bg-primary-500 hover:bg-primary-600 disabled:bg-primary-300 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
                  >
                    {isResending ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4" />
                        <span>Request New Verification Email</span>
                      </>
                    )}
                  </button>
                  
                  <Link
                    href="/auth/login"
                    className="block w-full bg-secondary-100 hover:bg-secondary-200 text-secondary-700 font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-center"
                  >
                    Back to Login
                  </Link>
                </>
              )}

              {verificationStatus === 'success' && (
                <Link
                  href="/auth/login"
                  className="block w-full bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-center"
                >
                  Continue to Login
                </Link>
              )}
            </div>

            {/* Help Text */}
            <div className="mt-6 pt-6 border-t border-secondary-200">
              <p className="text-xs text-secondary-500 text-center">
                Didn't receive the email? Check your spam folder or{' '}
                <button
                  onClick={resendVerification}
                  disabled={isResending || !email}
                  className="text-primary-500 hover:text-primary-600 underline disabled:text-primary-300"
                >
                  request a new one
                </button>
              </p>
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
