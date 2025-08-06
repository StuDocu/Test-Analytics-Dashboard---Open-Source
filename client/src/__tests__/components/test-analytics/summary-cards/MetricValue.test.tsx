import React from 'react';
import { render, screen } from '@testing-library/react';
import { MetricValue } from '../../../../components/test-analytics/summary-cards/MetricValue';
import { TrendingUpIcon } from 'lucide-react';
import '@testing-library/jest-dom';

describe('MetricValue', () => {
  const defaultProps = {
    value: '85%',
    icon: TrendingUpIcon,
    iconColor: 'text-green-500',
    color: 'text-gray-900'
  };

  it('renders value', () => {
    render(<MetricValue {...defaultProps} />);
    expect(screen.getByText('85%')).toBeInTheDocument();
  });

  it('renders with positive trend', () => {
    render(<MetricValue {...defaultProps} trend={5} />);
    
    const trendContainer = screen.getByTestId('trend-indicator');
    expect(trendContainer).toHaveClass('text-green-500');
    expect(trendContainer).toHaveTextContent('↑5%');
  });

  it('renders with negative trend', () => {
    render(<MetricValue {...defaultProps} trend={-3} />);
    
    const trendContainer = screen.getByTestId('trend-indicator');
    expect(trendContainer).toHaveClass('text-red-500');
    expect(trendContainer).toHaveTextContent('↓3%');
  });

  it('renders with zero trend', () => {
    render(<MetricValue {...defaultProps} trend={0} />);
    
    const trendContainer = screen.getByTestId('trend-indicator');
    expect(trendContainer).toHaveClass('text-gray-500');
    expect(trendContainer).toHaveTextContent('=0%');
  });

  it('renders subtitle when provided', () => {
    render(<MetricValue {...defaultProps} subtitle="vs last run" />);
    expect(screen.getByText('vs last run')).toBeInTheDocument();
    expect(screen.getByText('vs last run')).toHaveClass('text-xs', 'text-gray-500', 'mt-2');
  });

  it('applies custom color to value', () => {
    render(<MetricValue {...defaultProps} color="text-blue-600" />);
    const valueContainer = screen.getByTestId('value-container');
    expect(valueContainer).toHaveClass('text-blue-600');
  });

  it('renders icon with correct color', () => {
    render(<MetricValue {...defaultProps} />);
    const icon = screen.getByTestId('metric-icon');
    expect(icon).toHaveClass('text-green-500', 'h-8', 'w-8');
  });

  it('renders with numeric value', () => {
    render(<MetricValue {...defaultProps} value={42} />);
    expect(screen.getByText('42')).toBeInTheDocument();
  });
}); 