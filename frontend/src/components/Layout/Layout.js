'use client';

import { useAuth } from '@/contexts/AuthContext';
import Sidebar from './Sidebar';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Layout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-accent-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-accent-100">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main content */}
      <div className="lg:ml-64 main-content">
        <main className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
          {children}
        </main>
      </div>
    </div>
  );
}