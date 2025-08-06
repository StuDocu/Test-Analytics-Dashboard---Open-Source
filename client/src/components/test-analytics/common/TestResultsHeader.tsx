import React from 'react';
import { Search, X } from 'lucide-react';

interface TestResultsHeaderProps {
  title: string;
  testCount: number;
  suiteCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const TestResultsHeader: React.FC<TestResultsHeaderProps> = ({
  title,
  testCount,
  suiteCount,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">{title}</h2>
      
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">
          Showing {testCount} {testCount === 1 ? 'test' : 'tests'} in {suiteCount} {suiteCount === 1 ? 'suite' : 'suites'}
        </p>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search for test title..."
            className="pl-10 pr-10 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-primary w-64"
            aria-label="Search for test title"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute inset-y-0 right-0 flex items-center pr-3"
              aria-label="Clear search"
            >
              <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}; 