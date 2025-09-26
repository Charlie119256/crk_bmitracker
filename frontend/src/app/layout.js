import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'CRK BMI Tracker',
  description: 'Track your BMI with age-appropriate insights and analytics',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#212121',
                color: '#F4F4F4',
              },
              success: {
                iconTheme: {
                  primary: '#69945F',
                  secondary: '#F4F4F4',
                },
              },
              error: {
                iconTheme: {
                  primary: '#e74c3c',
                  secondary: '#F4F4F4',
                },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}