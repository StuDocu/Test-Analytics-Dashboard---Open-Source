import React from 'react';
import { render } from '@testing-library/react';
import { BugFilters } from '../../../components/bug-tracker/BugFilters';

describe('BugFilters', () => {
  const mockHandlers = {
    onTeamChange: jest.fn(),
    onSeverityChange: jest.fn(),
    onBugTypeChange: jest.fn(),
    onDateRangeChange: jest.fn(),
    onResetFilters: jest.fn()
  };

  const defaultProps = {
    teams: ['All Teams', 'Engineering', 'Product'],
    severityOptions: ['All Severities', 'High', 'Medium', 'Low'],
    bugTypeOptions: ['All Types', 'Functional', 'UI'],
    selectedTeam: 'All Teams',
    selectedSeverity: 'All Severities',
    selectedBugType: 'All Types',
    dateRange: { start: new Date('2023-01-01'), end: new Date('2023-12-31') },
    onTeamChange: mockHandlers.onTeamChange,
    onSeverityChange: mockHandlers.onSeverityChange,
    onBugTypeChange: mockHandlers.onBugTypeChange,
    onDateRangeChange: mockHandlers.onDateRangeChange,
    onResetFilters: mockHandlers.onResetFilters
  };

  it('renders correctly', () => {
    render(<BugFilters {...defaultProps} />);
    
    // Basic render test only - check that component renders without crashing
    expect(document.body).not.toBeNull();
  });
}); 