'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout/Layout';
import { 
  Activity, 
  TrendingUp, 
  Calendar, 
  Target,
  User,
  Heart,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && !authLoading) {
      fetchDashboardData();
    }
  }, [user, authLoading]);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/user/dashboard');
      if (response.data.success) {
        setDashboardData(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      if (error.response?.status === 401) {
        // Token expired or invalid, redirect to login
        localStorage.removeItem('token');
        window.location.href = '/auth/login';
      }
    } finally {
      setLoading(false);
    }
  };

  const getBMICategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case 'underweight':
        return 'bg-bmi-underweight';
      case 'normal':
      case 'normal weight':
      case 'healthy weight':
        return 'bg-bmi-normal';
      case 'overweight':
        return 'bg-bmi-overweight';
      case 'obese':
        return 'bg-bmi-obese';
      default:
        return 'bg-secondary-500';
    }
  };

  const getBMIIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'underweight':
        return <AlertCircle className="h-6 w-6" />;
      case 'normal':
        return <CheckCircle className="h-6 w-6" />;
      case 'overweight':
        return <AlertCircle className="h-6 w-6" />;
      case 'obese':
        return <AlertCircle className="h-6 w-6" />;
      default:
        return <Activity className="h-6 w-6" />;
    }
  };

  if (loading || authLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="spinner h-12 w-12"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-secondary-950">
                Welcome back, {user?.first_name}!
              </h1>
              <p className="text-secondary-600 mt-2">
                {user?.age_group === 'child' ? 'Child' : 'Adult'} • {user?.age} years old
              </p>
            </div>
            <div className="flex items-center space-x-2 text-primary-500 mt-4 sm:mt-0">
              <Heart className="h-6 w-6 sm:h-8 sm:w-8" />
              <span className="text-base sm:text-lg font-semibold">Health Tracker</span>
            </div>
          </div>
        </div>

        {/* Current BMI Card */}
        {dashboardData?.current_bmi && (
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg sm:text-xl font-semibold text-secondary-950">Current BMI</h2>
              <div className={`p-2 rounded-full ${getBMICategoryColor(dashboardData.current_bmi.category)}`}>
                {getBMIIcon(dashboardData.current_bmi.category)}
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-primary-500">
                  {dashboardData.current_bmi.value && !isNaN(parseFloat(dashboardData.current_bmi.value)) 
                    ? parseFloat(dashboardData.current_bmi.value).toFixed(1) 
                    : 'N/A'}
                </div>
                <div className="text-sm text-secondary-600">BMI Value</div>
              </div>
              
              <div className="text-center">
                <div className={`text-lg sm:text-2xl font-semibold px-3 sm:px-4 py-2 rounded-lg text-white ${getBMICategoryColor(dashboardData.current_bmi.category)}`}>
                  {dashboardData.current_bmi.category}
                </div>
                <div className="text-sm text-secondary-600 mt-1">
                  {dashboardData.current_bmi.age_group === 'child' ? 'Child Category' : 'Adult Category'}
                </div>
              </div>
              
              <div className="text-center sm:col-span-2 lg:col-span-1">
                <div className="text-base sm:text-lg font-semibold text-secondary-950">
                  {format(new Date(dashboardData.current_bmi.recorded_at), 'MMM dd, yyyy')}
                </div>
                <div className="text-sm text-secondary-600">Last Recorded</div>
              </div>
            </div>

            {/* BMI Interpretation */}
            {dashboardData.current_bmi.interpretation && (
              <div className="mt-6 p-4 bg-accent-100 rounded-lg">
                <h3 className="font-semibold text-secondary-950 mb-2">Health Insights</h3>
                <p className="text-secondary-700 text-sm mb-3">
                  {dashboardData.current_bmi.interpretation.description}
                </p>
                
                {dashboardData.current_bmi.interpretation.recommendations?.length > 0 && (
                  <div>
                    <h4 className="font-medium text-secondary-950 mb-2">Recommendations:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {dashboardData.current_bmi.interpretation.recommendations.map((rec, index) => (
                        <li key={index} className="text-sm text-secondary-700">{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-600">Total Records</p>
                <p className="text-2xl font-bold text-secondary-950">
                  {dashboardData?.statistics?.total_records || 0}
                </p>
              </div>
              <div className="p-3 bg-primary-100 rounded-full">
                <Activity className="h-6 w-6 text-primary-500" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-600">Average BMI</p>
                <p className="text-2xl font-bold text-secondary-950">
                  {dashboardData?.statistics?.average_bmi && !isNaN(parseFloat(dashboardData.statistics.average_bmi)) 
                    ? parseFloat(dashboardData.statistics.average_bmi).toFixed(1) 
                    : 'No records yet'}
                </p>
              </div>
              <div className="p-3 bg-primary-100 rounded-full">
                <TrendingUp className="h-6 w-6 text-primary-500" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-600">First Record</p>
                <p className="text-sm font-bold text-secondary-950">
                  {dashboardData?.statistics?.first_record 
                    ? format(new Date(dashboardData.statistics.first_record), 'MMM yyyy')
                    : 'N/A'
                  }
                </p>
              </div>
              <div className="p-3 bg-primary-100 rounded-full">
                <Calendar className="h-6 w-6 text-primary-500" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-600">Age Group</p>
                <p className="text-sm font-bold text-secondary-950 capitalize">
                  {user?.age_group || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-primary-100 rounded-full">
                <User className="h-6 w-6 text-primary-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Records */}
        {dashboardData?.recent_records?.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
            <h2 className="text-lg sm:text-xl font-semibold text-secondary-950 mb-4">Recent BMI Records</h2>
            
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-accent-200">
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">BMI</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Category</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Weight</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Height</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Percentile</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recent_records.map((record) => (
                    <tr key={record.bmi_id} className="border-b border-accent-100">
                      <td className="py-3 px-4 text-sm text-secondary-700">
                        {format(new Date(record.recorded_at), 'MMM dd, yyyy')}
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold text-secondary-950">
                        {record.bmi_value && !isNaN(parseFloat(record.bmi_value)) 
                          ? parseFloat(record.bmi_value).toFixed(1) 
                          : 'N/A'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getBMICategoryColor(record.bmi_category)}`}>
                          {record.bmi_category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-secondary-700">
                        {record.weight_kg} kg
                      </td>
                      <td className="py-3 px-4 text-sm text-secondary-700">
                        {record.height_cm} cm
                      </td>
                      <td className="py-3 px-4 text-sm text-secondary-700">
                        {record.percentile_data ? (
                          <div className="text-center">
                            <div className="font-semibold text-primary-600">
                              {record.percentile_data.calculated_percentile ? parseFloat(record.percentile_data.calculated_percentile).toFixed(1) : 'N/A'}th
                            </div>
                            <div className="text-xs text-secondary-500">
                              ({record.percentile_data.percentile_5th}-{record.percentile_data.percentile_95th})
                            </div>
                          </div>
                        ) : (
                          <span className="text-secondary-400">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4">
              {dashboardData.recent_records.map((record) => (
                <div key={record.bmi_id} className="border border-accent-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="text-sm font-semibold text-secondary-950">
                      {format(new Date(record.recorded_at), 'MMM dd, yyyy')}
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getBMICategoryColor(record.bmi_category)}`}>
                      {record.bmi_category}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-secondary-600">BMI</div>
                      <div className="font-semibold text-secondary-950">
                        {record.bmi_value && !isNaN(parseFloat(record.bmi_value)) 
                          ? parseFloat(record.bmi_value).toFixed(1) 
                          : 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className="text-secondary-600">Weight</div>
                      <div className="font-semibold text-secondary-950">{record.weight_kg} kg</div>
                    </div>
                    <div>
                      <div className="text-secondary-600">Height</div>
                      <div className="font-semibold text-secondary-950">{record.height_cm} cm</div>
                    </div>
                    <div>
                      <div className="text-secondary-600">Percentile</div>
                      <div className="font-semibold text-secondary-950">
                        {record.percentile_data ? (
                          <div>
                            <div className="text-primary-600">
                              {record.percentile_data.calculated_percentile ? parseFloat(record.percentile_data.calculated_percentile).toFixed(1) : 'N/A'}th
                            </div>
                            <div className="text-xs text-secondary-500">
                              ({record.percentile_data.percentile_5th}-{record.percentile_data.percentile_95th})
                            </div>
                          </div>
                        ) : (
                          <span className="text-secondary-400">N/A</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
          <h2 className="text-lg sm:text-xl font-semibold text-secondary-950 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link 
              href="/bmi/calculate" 
              className="btn-primary text-center block"
            >
              <Target className="h-5 w-5 inline mr-2" />
              Calculate BMI
            </Link>
            <Link 
              href="/bmi/history" 
              className="btn-outline text-center block"
            >
              <Calendar className="h-5 w-5 inline mr-2" />
              View History
            </Link>
            <Link 
              href="/bmi/analytics" 
              className="btn-secondary text-center block"
            >
              <TrendingUp className="h-5 w-5 inline mr-2" />
              View Analytics
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}