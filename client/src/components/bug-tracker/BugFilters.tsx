import React from 'react';
import "react-datepicker/dist/react-datepicker.css";

const FilterIcon = ({ className = "" }: { className?: string }) => (
  <svg 
    className={className}
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

interface BugFiltersProps {
  teams: string[];
  severityOptions: string[];
  bugTypeOptions: string[];
  selectedTeam: string;
  selectedSeverity: string;
  selectedBugType: string;
  dateRange: { start: Date; end: Date };
  onTeamChange: (team: string) => void;
  onSeverityChange: (severity: string) => void;
  onBugTypeChange: (type: string) => void;
  onDateRangeChange: (range: { start: Date; end: Date }) => void;
  onResetFilters: () => void;
}

export function BugFilters({
  teams,
  severityOptions,
  bugTypeOptions,
  selectedTeam,
  selectedSeverity,
  selectedBugType,
  dateRange,
  onTeamChange,
  onSeverityChange,
  onBugTypeChange,
  onDateRangeChange,
  onResetFilters,
}: BugFiltersProps) {
  const formatDateForInput = (date: Date) => {
    try {
      return date.toISOString().split('T')[0];
    } catch (error) {
      return '';
    }
  };

  const handleDateChange = (isStart: boolean) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const newDate = value ? new Date(value) : new Date();
    
    if (isStart) {
      onDateRangeChange({ ...dateRange, start: newDate });
    } else {
      onDateRangeChange({ ...dateRange, end: newDate });
    }
  };

  const hasActiveFilters = selectedTeam !== 'All Teams' || 
                          selectedSeverity !== 'All Severities' || 
                          selectedBugType !== 'All Types';

  return (
    <div className="bg-gray-800/90 backdrop-blur-sm rounded-lg p-6 mb-8">
      {hasActiveFilters && (
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg px-4 py-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-blue-400">
              <FilterIcon className="w-5 h-5" />
            </span>
            <span className="text-blue-100">Active filters applied</span>
          </div>
        </div>
      )}

      <div className="flex flex-col space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-white">Filters</h2>
          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              className="px-4 py-2 text-sm text-blue-300 hover:text-blue-200 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg border border-blue-500/30 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-3">
            <label className="text-gray-400 text-sm mb-2 block">Team</label>
            <select
              value={selectedTeam}
              onChange={(e) => onTeamChange(e.target.value)}
              className="w-full bg-gray-700/50 text-white rounded-lg px-4 py-2.5 border border-gray-600 hover:border-blue-500/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors"
            >
              {teams.map(team => (
                <option key={team} value={team}>{team}</option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label className="text-gray-400 text-sm mb-2 block">Severity</label>
            <select
              value={selectedSeverity}
              onChange={(e) => onSeverityChange(e.target.value)}
              className="w-full bg-gray-700/50 text-white rounded-lg px-4 py-2.5 border border-gray-600 hover:border-blue-500/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors"
            >
              {severityOptions.map(severity => (
                <option key={severity} value={severity}>{severity}</option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label className="text-gray-400 text-sm mb-2 block">Bug Type</label>
            <select
              value={selectedBugType}
              onChange={(e) => onBugTypeChange(e.target.value)}
              className="w-full bg-gray-700/50 text-white rounded-lg px-4 py-2.5 border border-gray-600 hover:border-blue-500/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors"
            >
              {bugTypeOptions.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label className="text-gray-400 text-sm mb-2 block">Date Range</label>
            <div className="flex gap-2">
              <input
                type="date"
                value={formatDateForInput(dateRange.start)}
                onChange={handleDateChange(true)}
                className="w-full bg-gray-700/50 text-white rounded-lg px-3 py-2.5 border border-gray-600 hover:border-blue-500/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors text-sm"
              />
              <input
                type="date"
                value={formatDateForInput(dateRange.end)}
                onChange={handleDateChange(false)}
                className="w-full bg-gray-700/50 text-white rounded-lg px-3 py-2.5 border border-gray-600 hover:border-blue-500/50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors text-sm"
                min={formatDateForInput(dateRange.start)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 