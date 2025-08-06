import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SortButton } from '../../../../components/test-analytics/common/SortButton';
import { SortField } from '../../../../hooks/useSortedSuites';
import '@testing-library/jest-dom';

describe('SortButton', () => {
  const defaultProps = {
    field: 'duration' as SortField,
    label: 'Duration',
    currentSortField: 'duration' as SortField,
    currentSortOrder: 'asc' as const,
    onSort: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with label', () => {
    render(<SortButton {...defaultProps} />);
    expect(screen.getByText('Duration')).toBeInTheDocument();
  });

  it('calls onSort with field when clicked', () => {
    render(<SortButton {...defaultProps} />);
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    
    expect(defaultProps.onSort).toHaveBeenCalledWith(defaultProps.field);
    expect(defaultProps.onSort).toHaveBeenCalledTimes(1);
  });

  it('shows active state when current field matches button field', () => {
    render(<SortButton {...defaultProps} />);
    
    const icon = screen.getByRole('button').querySelector('svg');
    expect(icon).toHaveClass('text-black');
    expect(icon).not.toHaveClass('text-gray-400');
  });

  it('shows inactive state when current field does not match button field', () => {
    render(
      <SortButton 
        {...defaultProps} 
        currentSortField={'name' as SortField} 
      />
    );
    
    const icon = screen.getByRole('button').querySelector('svg');
    expect(icon).toHaveClass('text-gray-400');
    expect(icon).not.toHaveClass('text-black');
  });

  it('shows ascending sort indicator when field is active and order is asc', () => {
    render(<SortButton {...defaultProps} />);
    
    const indicator = screen.getByText('(↑)');
    expect(indicator).toBeInTheDocument();
    expect(indicator).toHaveClass('text-xs', 'text-gray-500', 'ml-1');
  });

  it('shows descending sort indicator when field is active and order is desc', () => {
    render(
      <SortButton 
        {...defaultProps} 
        currentSortOrder="desc" 
      />
    );
    
    const indicator = screen.getByText('(↓)');
    expect(indicator).toBeInTheDocument();
    expect(indicator).toHaveClass('text-xs', 'text-gray-500', 'ml-1');
  });

  it('does not show sort indicator when field is not active', () => {
    render(
      <SortButton 
        {...defaultProps} 
        currentSortField={'name' as SortField} 
      />
    );
    
    expect(screen.queryByText('(↑)')).not.toBeInTheDocument();
    expect(screen.queryByText('(↓)')).not.toBeInTheDocument();
  });

  it('has correct hover styles', () => {
    render(<SortButton {...defaultProps} />);
    
    const button = screen.getByRole('button');
    expect(button).toHaveClass('hover:bg-gray-100', 'px-2', 'py-1', 'rounded');
  });
}); 