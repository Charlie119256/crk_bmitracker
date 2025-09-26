'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Configure axios defaults and interceptors
  useEffect(() => {
    // Configure axios to send cookies with requests
    axios.defaults.withCredentials = true;

    // Add response interceptor to handle 401 errors globally
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Don't redirect to login for certain auth pages
          const currentPath = window.location.pathname;
          const authPages = ['/auth/reset-password', '/auth/verify-email', '/auth/forgot-password'];
          
          if (!authPages.some(page => currentPath.startsWith(page))) {
            // Token expired or invalid
            setUser(null);
            router.push('/auth/login');
          }
        }
        return Promise.reject(error);
      }
    );

    // Cleanup interceptor on unmount
    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [router]);

  // Check if user is logged in on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/auth/verify');
      if (response.data.success) {
        setUser(response.data.data.user);
      }
    } catch (error) {
      // 401 is expected when no valid cookie exists (first visit, after logout, expired token)
      if (error.response?.status === 401) {
        console.log('No valid authentication cookie found - user needs to login');
      } else {
        console.error('Auth check failed:', error);
      }
      // No need to clear localStorage since we're using cookies
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      const response = await axios.post('http://localhost:5001/api/auth/login', {
        username,
        password,
      });

      if (response.data.success) {
        const { user: userData } = response.data.data;
        setUser(userData);
        toast.success('Login successful!');
        return { success: true };
      }
    } catch (error) {
      // Don't show toast for email verification required (403)
      if (error.response?.status !== 403) {
        const message = error.response?.data?.message || 'Login failed';
        toast.error(message);
      }
      throw error; // Re-throw so login page can handle 403 specifically
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post('http://localhost:5001/api/auth/register', userData);

      if (response.data.success) {
        const { user: newUser } = response.data.data;
        setUser(newUser);
        toast.success('Registration successful!');
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await axios.post('http://localhost:5001/api/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      toast.success('Logged out successfully');
      router.push('/auth/login');
    }
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}