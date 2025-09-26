'use client';

import { useState } from 'react';
import { Calendar, Filter, X } from 'lucide-react';

export default function DateRangeFilter({
  onDateRangeChange,
  className = ''
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const handleApply = () => {
    onDateRangeChange({
      from: dateFrom || null,
      to: dateTo || null
    });
    setIsOpen(false);
  };

  const handleClear = () => {
    setDateFrom('');
    setDateTo('');
    onDateRangeChange({
      from: null,
      to: null
    });
    setIsOpen(false);
  };

  const hasActiveFilter = dateFrom || dateTo;

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-2 rounded-lg border transition-colors ${
          hasActiveFilter
            ? 'bg-primary-50 border-primary-300 text-primary-700'
            : 'bg-white border-accent-300 text-secondary-700 hover:bg-accent-50'
        }`}
        title="Filter by date range"
      >
        <Filter className="h-4 w-4" />
        {hasActiveFilter && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary-500 rounded-full"></div>
        )}
      </button>

      {isOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Filter Panel */}
          <div className="absolute top-full left-0 mt-2 bg-white border border-accent-300 rounded-lg shadow-lg z-20 p-4 w-80">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-secondary-950">Filter by Date Range</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-secondary-400 hover:text-secondary-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="dateFrom" className="block text-xs font-medium text-secondary-700 mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  id="dateFrom"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full px-3 py-2 border border-accent-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                />
              </div>

              <div>
                <label htmlFor="dateTo" className="block text-xs font-medium text-secondary-700 mb-1">
                  To Date
                </label>
                <input
                  type="date"
                  id="dateTo"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full px-3 py-2 border border-accent-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  onClick={handleApply}
                  className="flex-1 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium py-2 px-3 rounded-lg transition-colors"
                >
                  Apply Filter
                </button>
                <button
                  onClick={handleClear}
                  className="px-3 py-2 text-secondary-600 hover:text-secondary-800 text-sm font-medium border border-accent-300 rounded-lg hover:bg-accent-50 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>

            {hasActiveFilter && (
              <div className="mt-3 pt-3 border-t border-accent-200">
                <div className="text-xs text-secondary-600">
                  <strong>Active filter:</strong>
                  <div className="mt-1">
                    {dateFrom && <div>From: {new Date(dateFrom).toLocaleDateString()}</div>}
                    {dateTo && <div>To: {new Date(dateTo).toLocaleDateString()}</div>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
