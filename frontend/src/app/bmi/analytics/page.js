'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout/Layout';
import Pagination from '@/components/Pagination';
import DateRangeFilter from '@/components/DateRangeFilter';
import { 
  BarChart3, 
  TrendingUp, 
  PieChart
} from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';

export default function AnalyticsPage() {
  const { user, loading: authLoading } = useAuth();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [dateRange, setDateRange] = useState({ from: null, to: null });

  useEffect(() => {
    if (user && !authLoading) {
      fetchAnalyticsData();
    }
  }, [user, authLoading, currentPage, dateRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      let url = `http://localhost:5001/api/bmi/statistics?page=${currentPage}&limit=10`;
      
      // Add date range filters if provided
      if (dateRange.from) {
        url += `&date_from=${dateRange.from}`;
      }
      if (dateRange.to) {
        url += `&date_to=${dateRange.to}`;
      }
      
      const response = await axios.get(url);
      if (response.data.success) {
        setAnalyticsData(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch analytics data:', error);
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
        return '#3498db';
      case 'normal':
      case 'normal weight':
      case 'healthy weight':
        return '#27ae60';
      case 'overweight':
        return '#f39c12';
      case 'obese':
        return '#e74c3c';
      default:
        return '#95a5a6';
    }
  };

  const formatChartData = () => {
    if (!analyticsData?.trend_data) return [];
    
    return analyticsData.trend_data.map((record, index) => ({
      name: index === 0 ? format(new Date(record.date), 'MMM dd, yyyy') : format(new Date(record.date), 'MMM dd'),
      bmi: parseFloat(record.bmi_value),
      weight: parseFloat(record.weight_kg),
      height: parseFloat(record.height_cm),
      category: record.bmi_category,
      age: record.age_at_measurement
    }));
  };

  const formatCategoryData = () => {
    if (!analyticsData?.category_distribution) return [];
    
    return analyticsData.category_distribution.map((item) => ({
      name: item.bmi_category,
      value: item.count,
      percentage: item.percentage,
      color: getBMICategoryColor(item.bmi_category)
    }));
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleDateRangeChange = (newDateRange) => {
    setDateRange(newDateRange);
    setCurrentPage(1); // Reset to first page when filtering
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

  const chartData = formatChartData();
  const categoryData = formatCategoryData();

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
          <div className="flex flex-col space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
              <div className="p-3 bg-primary-100 rounded-full self-start">
                <BarChart3 className="h-6 w-6 sm:h-8 sm:w-8 text-primary-500" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-secondary-950">BMI Analytics</h1>
                <p className="text-sm sm:text-base text-secondary-600">
                  Comprehensive insights into your BMI trends and patterns
                </p>
              </div>
            </div>
            
            {/* Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
              <div className="flex items-center space-x-3">
                <DateRangeFilter onDateRangeChange={handleDateRangeChange} />
              </div>
              {analyticsData?.pagination && (
                <div className="text-sm text-secondary-600">
                  Total: {analyticsData.pagination.total_records} records
                </div>
              )}
            </div>
          </div>
        </div>


        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* BMI Trend Chart */}
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
            <h2 className="text-lg sm:text-xl font-semibold text-secondary-950 mb-4 sm:mb-6">BMI Trend Over Time</h2>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#6b7280"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="#6b7280"
                    fontSize={12}
                    domain={['dataMin - 2', 'dataMax + 2']}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#212121',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#F4F4F4'
                    }}
                    formatter={(value, name) => [
                      `${value}`,
                      name === 'bmi' ? 'BMI' : name === 'weight' ? 'Weight (kg)' : 'Height (cm)'
                    ]}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="bmi" 
                    stroke="#69945F" 
                    strokeWidth={3}
                    dot={{ fill: '#69945F', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#69945F', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-secondary-500">
                <div className="text-center">
                  <TrendingUp className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p>No data available for trend analysis</p>
                </div>
              </div>
            )}
          </div>

          {/* Category Distribution */}
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
            <h2 className="text-lg sm:text-xl font-semibold text-secondary-950 mb-4 sm:mb-6">BMI Category Distribution</h2>
            {categoryData.length > 0 ? (
              <div className="space-y-4">
                <ResponsiveContainer width="100%" height={180}>
                  <RechartsPieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: '#212121',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#F4F4F4'
                      }}
                      formatter={(value, name, props) => [
                        `${value} records (${props.payload.percentage}%)`,
                        props.payload.name
                      ]}
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {categoryData.map((item) => (
                    <div key={item.name} className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-xs sm:text-sm text-secondary-700">
                        {item.name}: {item.value} ({item.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 text-secondary-500">
                <div className="text-center">
                  <PieChart className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p>No data available for distribution</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Statistics */}
        {analyticsData?.trend_data && analyticsData.trend_data.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
            <h2 className="text-lg sm:text-xl font-semibold text-secondary-950 mb-4 sm:mb-6">Recent Measurements</h2>
            
            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-accent-100">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Age</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">BMI</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Category</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Weight</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Height</th>
                    <th className="text-left py-3 px-4 font-medium text-secondary-700">Percentile</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsData.trend_data.slice(0, 10).map((record, index) => (
                    <tr key={record.bmi_id || `trend-${index}`} className="border-b border-accent-100">
                      <td className="py-3 px-4 text-sm text-secondary-700">
                        {format(new Date(record.date), 'MMM dd, yyyy')}
                      </td>
                      <td className="py-3 px-4 text-sm text-secondary-700">
                        {record.age_at_measurement} years
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold text-secondary-950">
                        {record.bmi_value}
                      </td>
                      <td className="py-3 px-4">
                        <span 
                          className="px-3 py-1 rounded-full text-xs font-medium text-white"
                          style={{ backgroundColor: getBMICategoryColor(record.bmi_category) }}
                        >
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
            <div className="lg:hidden space-y-4">
              {analyticsData.trend_data.slice(0, 10).map((record, index) => (
                <div key={record.bmi_id || `mobile-trend-${index}`} className="border border-accent-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="text-sm font-semibold text-secondary-950">
                        {format(new Date(record.date), 'MMM dd, yyyy')}
                      </div>
                      <div className="text-xs text-secondary-600">
                        Age: {record.age_at_measurement} years
                      </div>
                    </div>
                    <span 
                      className="px-2 py-1 rounded-full text-xs font-medium text-white"
                      style={{ backgroundColor: getBMICategoryColor(record.bmi_category) }}
                    >
                      {record.bmi_category}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-secondary-600">BMI</div>
                      <div className="font-semibold text-secondary-950">{record.bmi_value}</div>
                    </div>
                    <div>
                      <div className="text-xs text-secondary-600">Weight</div>
                      <div className="font-semibold text-secondary-950">{record.weight_kg} kg</div>
                    </div>
                    <div>
                      <div className="text-xs text-secondary-600">Height</div>
                      <div className="font-semibold text-secondary-950">{record.height_cm} cm</div>
                    </div>
                    <div>
                      <div className="text-xs text-secondary-600">Percentile</div>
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

            {/* Pagination */}
            {analyticsData?.pagination && (
              <Pagination
                currentPage={analyticsData.pagination.current_page}
                totalPages={analyticsData.pagination.total_pages}
                totalRecords={analyticsData.pagination.total_records}
                recordsPerPage={analyticsData.pagination.records_per_page}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        )}

        {/* Insights */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
          <h2 className="text-lg sm:text-xl font-semibold text-secondary-950 mb-4 sm:mb-6">Health Insights</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="p-4 bg-accent-100 rounded-lg">
              <h3 className="font-semibold text-secondary-950 mb-2">Tracking Period</h3>
              <p className="text-sm text-secondary-700">
                {analyticsData?.overview?.first_record && analyticsData?.overview?.latest_record ? (
                  <>
                    From {format(new Date(analyticsData.overview.first_record), 'MMM dd, yyyy')} to{' '}
                    {format(new Date(analyticsData.overview.latest_record), 'MMM dd, yyyy')}
                  </>
                ) : (
                  'No tracking period available'
                )}
              </p>
            </div>
            
            <div className="p-4 bg-primary-100 rounded-lg">
              <h3 className="font-semibold text-primary-700 mb-2">Age-Appropriate Analysis</h3>
              <p className="text-sm text-primary-600">
                {user?.age_group === 'child' 
                  ? 'BMI categories are based on age and gender-specific percentiles from growth charts.'
                  : 'BMI categories are based on standard adult cutoff values.'
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
