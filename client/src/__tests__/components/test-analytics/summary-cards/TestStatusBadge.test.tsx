import React from 'react';
import { render, screen } from '@testing-library/react';
import { TestStatusBadge } from '../../../../components/test-analytics/summary-cards/TestStatusBadge';
import { CheckCircle } from 'lucide-react';
import '@testing-library/jest-dom';

describe('TestStatusBadge', () => {
  const defaultProps = {
    icon: CheckCircle,
    count: 42,
    label: 'passed',
    color: 'text-green-600'
  };

  it('renders with count and label', () => {
    render(<TestStatusBadge {...defaultProps} />);
    expect(screen.getByText('42 passed')).toBeInTheDocument();
  });

  it('applies custom color class', () => {
    render(<TestStatusBadge {...defaultProps} />);
    const badge = screen.getByText('42 passed');
    expect(badge).toHaveClass('text-green-600');
  });

  it('renders icon with correct styling', () => {
    render(<TestStatusBadge {...defaultProps} />);
    const icon = screen.getByTestId('status-icon');
    expect(icon).toHaveClass('h-3', 'w-3', 'inline', 'mr-1');
  });

  it('renders with different icon and color', () => {
    const props = {
      ...defaultProps,
      icon: CheckCircle,
      color: 'text-red-600',
      count: 5,
      label: 'failed'
    };
    render(<TestStatusBadge {...props} />);
    
    expect(screen.getByText('5 failed')).toBeInTheDocument();
    const badge = screen.getByText('5 failed');
    expect(badge).toHaveClass('text-red-600');
  });

  it('renders with zero count', () => {
    const props = {
      ...defaultProps,
      count: 0
    };
    render(<TestStatusBadge {...props} />);
    expect(screen.getByText('0 passed')).toBeInTheDocument();
  });

  it('applies text-xs class for small text', () => {
    render(<TestStatusBadge {...defaultProps} />);
    const badge = screen.getByText('42 passed');
    expect(badge).toHaveClass('text-xs');
  });
}); 