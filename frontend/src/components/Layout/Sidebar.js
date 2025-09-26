'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  Calculator, 
  History, 
  BarChart3, 
  User, 
  Settings, 
  LogOut,
  Menu,
  X,
  Activity
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import ConfirmationDialog from '@/components/ConfirmationDialog';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'BMI Calculator', href: '/bmi/calculate', icon: Calculator },
  { name: 'BMI History', href: '/bmi/history', icon: History },
  { name: 'Analytics', href: '/bmi/analytics', icon: BarChart3 },
  { name: 'Profile', href: '/profile', icon: User },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setShowLogoutConfirm(false);
  };

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-md bg-primary-500 text-white hover:bg-primary-600 transition-colors"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        sidebar-container w-64 bg-secondary-950 transform transition-transform duration-300 ease-in-out z-50
        lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 px-4 bg-primary-500">
            <div className="flex items-center space-x-2">
              <Activity className="h-8 w-8 text-white" />
              <span className="text-xl font-bold text-white">CRK BMI</span>
            </div>
          </div>

          {/* User Info */}
          <div className="px-4 py-4 border-b border-secondary-800">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {user?.first_name?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-accent-100 truncate">
                  {user?.first_name} {user?.last_name}
                </p>
                <p className="text-xs text-accent-400 truncate">
                  {user?.age_group === 'child' ? 'Child' : 'Adult'} • {user?.age} years
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`
                    flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                    ${isActive 
                      ? 'bg-primary-500 text-white' 
                      : 'text-accent-300 hover:bg-secondary-800 hover:text-accent-100'
                    }
                  `}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="px-4 py-4 border-t border-secondary-800">
            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="flex items-center w-full px-3 py-2 text-sm font-medium text-accent-300 rounded-md hover:bg-secondary-800 hover:text-accent-100 transition-colors"
            >
              <LogOut className="mr-3 h-5 w-5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        title="Confirm Logout"
        message="Are you sure you want to logout? You'll need to sign in again to access your account."
        confirmText="Logout"
        cancelText="Cancel"
        type="warning"
      />
    </>
  );
}