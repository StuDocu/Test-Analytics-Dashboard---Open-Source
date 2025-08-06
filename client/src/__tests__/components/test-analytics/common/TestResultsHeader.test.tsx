import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TestResultsHeader } from '../../../../components/test-analytics/common/TestResultsHeader';

describe('TestResultsHeader', () => {
  const defaultProps = {
    title: 'Test Results',
    testCount: 42,
    suiteCount: 5,
    searchQuery: '',
    onSearchChange: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with the correct title', () => {
    render(<TestResultsHeader {...defaultProps} />);
    expect(screen.getByText('Test Results')).toBeInTheDocument();
  });

  it('displays the correct test and suite counts', () => {
    render(<TestResultsHeader {...defaultProps} />);
    const countText = screen.getByText(/Showing 42 tests in 5 suites/i);
    expect(countText).toBeInTheDocument();
  });

  it('displays singular form when there is only one test or suite', () => {
    const { container } = render(<TestResultsHeader {...defaultProps} testCount={1} suiteCount={1} />);
    // Find the paragraph element that contains the count text
    const countElement = container.querySelector('p.text-sm.text-gray-500');
    expect(countElement).not.toBeNull();
    expect(countElement?.textContent).toContain('Showing 1 test in 1 suite');
  });

  it('renders the search input with correct placeholder', () => {
    render(<TestResultsHeader {...defaultProps} />);
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    expect(searchInput).toBeInTheDocument();
    expect(searchInput).toHaveAttribute('aria-label', 'Search for test title');
  });

  it('renders the search icon', () => {
    render(<TestResultsHeader {...defaultProps} />);
    const searchIcon = document.querySelector('svg.lucide-search');
    expect(searchIcon).toBeInTheDocument();
  });

  it('does not show clear button when search query is empty', () => {
    render(<TestResultsHeader {...defaultProps} searchQuery="" />);
    const clearButton = screen.queryByLabelText('Clear search');
    expect(clearButton).not.toBeInTheDocument();
  });

  it('shows clear button when search query is not empty', () => {
    render(<TestResultsHeader {...defaultProps} searchQuery="test" />);
    const clearButton = screen.getByLabelText('Clear search');
    expect(clearButton).toBeInTheDocument();
  });

  it('calls onSearchChange when typing in the search input', () => {
    render(<TestResultsHeader {...defaultProps} />);
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    
    fireEvent.change(searchInput, { target: { value: 'test query' } });
    
    expect(defaultProps.onSearchChange).toHaveBeenCalledWith('test query');
  });

  it('calls onSearchChange with empty string when clear button is clicked', () => {
    render(<TestResultsHeader {...defaultProps} searchQuery="test" />);
    const clearButton = screen.getByLabelText('Clear search');
    
    fireEvent.click(clearButton);
    
    expect(defaultProps.onSearchChange).toHaveBeenCalledWith('');
  });

  it('displays the search query in the input field', () => {
    const searchQuery = 'search term';
    render(<TestResultsHeader {...defaultProps} searchQuery={searchQuery} />);
    
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    expect(searchInput).toHaveValue(searchQuery);
  });

  it('has the correct styling for the title', () => {
    render(<TestResultsHeader {...defaultProps} />);
    const titleElement = screen.getByText('Test Results');
    expect(titleElement).toHaveClass('text-2xl', 'font-bold');
  });

  it('has the correct styling for the test count text', () => {
    render(<TestResultsHeader {...defaultProps} />);
    const countElement = screen.getByText('Showing 42 tests in 5 suites');
    expect(countElement).toHaveClass('text-sm', 'text-gray-500');
  });

  it('has the correct layout with title at the top and search/count below', () => {
    const { container } = render(<TestResultsHeader {...defaultProps} />);
    
    // The container should have a space-y-4 class for vertical spacing
    const outerDiv = container.firstChild;
    expect(outerDiv).toHaveClass('space-y-4');
    
    // The second div should have flex layout for horizontal alignment
    const flexDiv = container.querySelector('.flex');
    expect(flexDiv).toHaveClass('flex', 'justify-between', 'items-center');
  });
}); 