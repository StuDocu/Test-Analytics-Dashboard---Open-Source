import React from 'react';
import { ArrowUpDown } from 'lucide-react';
import { SortField, SortOrder } from '../../../hooks/useSortedSuites';

interface SortButtonProps {
  field: SortField;
  label: string;
  currentSortField: SortField;
  currentSortOrder: SortOrder;
  onSort: (field: SortField) => void;
}

export const SortButton: React.FC<SortButtonProps> = ({
  field,
  label,
  currentSortField,
  currentSortOrder,
  onSort
}) => (
  <button
    onClick={() => onSort(field)}
    className="flex items-center gap-1 hover:bg-gray-100 px-2 py-1 rounded"
  >
    {label}
    <ArrowUpDown 
      className={`h-4 w-4 ${
        currentSortField === field ? 'text-black' : 'text-gray-400'
      }`} 
    />
    {currentSortField === field && (
      <span className="text-xs text-gray-500 ml-1">
        ({currentSortOrder === 'asc' ? '↑' : '↓'})
      </span>
    )}
  </button>
);

export default SortButton; 