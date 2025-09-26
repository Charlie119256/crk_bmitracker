'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout/Layout';
import Pagination from '@/components/Pagination';
import DateRangeFilter from '@/components/DateRangeFilter';
import { 
  History, 
  Calendar, 
  TrendingUp, 
  Trash2,
  Eye
} from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function BMIHistoryPage() {
  const { user, authLoading } = useAuth();
  const [historyData, setHistoryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);
  const [dateRange, setDateRange] = useState({ from: null, to: null });

  useEffect(() => {
    if (user && !authLoading) {
      fetchHistoryData();
    }
  }, [currentPage, dateRange, user, authLoading]);

  const fetchHistoryData = async () => {
    try {
      setLoading(true);
      let url = `http://localhost:5001/api/bmi/history?page=${currentPage}&limit=10`;
      
      // Add date range filters if provided
      if (dateRange.from) {
        url += `&date_from=${dateRange.from}`;
      }
      if (dateRange.to) {
        url += `&date_to=${dateRange.to}`;
      }
      
      const response = await axios.get(url);
      if (response.data.success) {
        setHistoryData(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch history data:', error);
      if (error.response?.status === 401) {
        toast.error('Please log in to view your BMI history');
        // Redirect to login will be handled by the auth context interceptor
      } else {
        toast.error('Failed to load BMI history');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (bmiId) => {
    if (!confirm('Are you sure you want to delete this BMI record?')) {
      return;
    }

    setDeletingId(bmiId);
    try {
      const response = await axios.delete(`http://localhost:5001/api/bmi/${bmiId}`);
      if (response.data.success) {
        toast.success('BMI record deleted successfully');
        fetchHistoryData(); // Refresh the data
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete BMI record';
      toast.error(message);
    } finally {
      setDeletingId(null);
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

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 animate-fade-in-up">
          <div className="flex flex-col space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-primary-100 rounded-full">
                  <History className="h-6 w-6 sm:h-8 sm:w-8 text-primary-500" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-secondary-950">BMI History</h1>
                  <p className="text-sm sm:text-base text-secondary-600">
                    Track your BMI measurements over time
                  </p>
                </div>
              </div>
              <a 
                href="/bmi/calculate" 
                className="btn-primary w-full sm:w-auto text-center"
              >
                <TrendingUp className="h-5 w-5 mr-2" />
                Calculate New BMI
              </a>
            </div>
            
            {/* Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
              <div className="flex items-center space-x-3">
                <DateRangeFilter onDateRangeChange={handleDateRangeChange} />
              </div>
              {historyData?.pagination && (
                <div className="text-sm text-secondary-600">
                  Total: {historyData.pagination.total_records} records
                </div>
              )}
            </div>
          </div>
        </div>


        {/* BMI Records Table */}
        <div className="bg-white rounded-lg shadow-sm animate-fade-in-up">
          <div className="p-4 sm:p-6 border-b border-accent-200">
            <h2 className="text-lg sm:text-xl font-semibold text-secondary-950">Your BMI Records</h2>
          </div>

          {historyData?.records?.length > 0 ? (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-accent-100">
                    <tr>
                      <th className="text-left py-4 px-6 font-medium text-secondary-700">Date</th>
                      <th className="text-left py-4 px-6 font-medium text-secondary-700">Age</th>
                      <th className="text-left py-4 px-6 font-medium text-secondary-700">BMI</th>
                      <th className="text-left py-4 px-6 font-medium text-secondary-700">Category</th>
                      <th className="text-left py-4 px-6 font-medium text-secondary-700">Weight</th>
                      <th className="text-left py-4 px-6 font-medium text-secondary-700">Height</th>
                      <th className="text-left py-4 px-6 font-medium text-secondary-700">Percentile</th>
                      <th className="text-left py-4 px-6 font-medium text-secondary-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyData.records.map((record) => (
                      <tr key={record.bmi_id} className="border-b border-accent-100 hover:bg-accent-50">
                        <td className="py-4 px-6 text-sm text-secondary-700">
                          {format(new Date(record.recorded_at), 'MMM dd, yyyy')}
                        </td>
                        <td className="py-4 px-6 text-sm text-secondary-700">
                          {record.age_at_measurement} years
                        </td>
                        <td className="py-4 px-6 text-sm font-semibold text-secondary-950">
                          {record.bmi_value}
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${getBMICategoryColor(record.bmi_category)}`}>
                            {record.bmi_category}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-sm text-secondary-700">
                          {record.weight_kg} kg
                        </td>
                        <td className="py-4 px-6 text-sm text-secondary-700">
                          {record.height_cm} cm
                        </td>
                        <td className="py-4 px-6 text-sm text-secondary-700">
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
                        <td className="py-4 px-6">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleDelete(record.bmi_id)}
                              disabled={deletingId === record.bmi_id}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                              title="Delete record"
                            >
                              {deletingId === record.bmi_id ? (
                                <div className="spinner h-4 w-4"></div>
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="lg:hidden space-y-4 p-4">
                {historyData.records.map((record) => (
                  <div key={record.bmi_id} className="border border-accent-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="text-sm font-semibold text-secondary-950">
                          {format(new Date(record.recorded_at), 'MMM dd, yyyy')}
                        </div>
                        <div className="text-xs text-secondary-600">
                          Age: {record.age_at_measurement} years
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getBMICategoryColor(record.bmi_category)}`}>
                        {record.bmi_category}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-3">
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
                    
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleDelete(record.bmi_id)}
                        disabled={deletingId === record.bmi_id}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete record"
                      >
                        {deletingId === record.bmi_id ? (
                          <div className="spinner h-4 w-4"></div>
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="p-12 text-center">
              <History className="h-16 w-16 text-accent-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-secondary-700 mb-2">No BMI records found</h3>
              <p className="text-secondary-600 mb-6">
                Start tracking your BMI by calculating your first measurement.
              </p>
              <a 
                href="/bmi/calculate" 
                className="btn-primary"
              >
                Calculate BMI
              </a>
            </div>
          )}
        </div>

        {/* Pagination */}
        {historyData?.pagination && (
          <Pagination
            currentPage={historyData.pagination.current_page}
            totalPages={historyData.pagination.total_pages}
            totalRecords={historyData.pagination.total_records}
            recordsPerPage={historyData.pagination.records_per_page}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </Layout>
  );
}
