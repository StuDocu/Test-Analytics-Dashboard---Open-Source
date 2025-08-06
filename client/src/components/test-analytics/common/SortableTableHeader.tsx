import React from 'react';
import { SortField } from '../../../hooks/useSortedSuites';

interface SortableTableHeaderProps { 
  label: string; 
  field: SortField;
  currentSortField: SortField;
  currentSortOrder: 'asc' | 'desc';
  onSort: (field: SortField) => void;
}

export const SortableTableHeader: React.FC<SortableTableHeaderProps> = ({
  label,
  field,
  currentSortField,
  currentSortOrder,
  onSort
}) => (
  <div className="flex items-center justify-center whitespace-nowrap">
    <button
      onClick={() => onSort(field)}
      className="flex items-center gap-1 hover:bg-gray-100 px-2 py-1 rounded"
    >
      {label}
      {currentSortField === field && (
        <span className="text-xs text-gray-500 ml-1" data-testid="sort-indicator">
          ({currentSortOrder === 'asc' ? '↑' : '↓'})
        </span>
      )}
    </button>
  </div>
);

export default SortableTableHeader; 