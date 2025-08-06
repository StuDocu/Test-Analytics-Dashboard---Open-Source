import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SortableTableHeader } from '../../../../components/test-analytics/common/SortableTableHeader';

describe('SortableTableHeader', () => {
  const defaultProps = {
    label: 'Test Header',
    field: 'name' as const,
    currentSortField: 'name' as const,
    currentSortOrder: 'asc' as const,
    onSort: jest.fn(),
  };

  it('renders the label correctly', () => {
    render(<SortableTableHeader {...defaultProps} />);
    expect(screen.getByText('Test Header')).toBeInTheDocument();
  });

  it('calls onSort when clicked', () => {
    const onSort = jest.fn();
    render(<SortableTableHeader {...defaultProps} onSort={onSort} />);
    
    fireEvent.click(screen.getByText('Test Header'));
    expect(onSort).toHaveBeenCalledWith('name');
  });

  it('shows sort indicator when field matches current sort field', () => {
    render(<SortableTableHeader {...defaultProps} />);
    expect(screen.getByTestId('sort-indicator')).toBeInTheDocument();
    expect(screen.getByText('(↑)')).toBeInTheDocument();
  });

  it('shows correct sort direction indicator', () => {
    render(<SortableTableHeader {...defaultProps} currentSortOrder="desc" />);
    expect(screen.getByText('(↓)')).toBeInTheDocument();
  });

  it('does not show sort indicator when field does not match current sort field', () => {
    render(<SortableTableHeader {...defaultProps} currentSortField="passRate" />);
    expect(screen.queryByTestId('sort-indicator')).not.toBeInTheDocument();
  });
}); 