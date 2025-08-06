import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MetricHeader } from '../../../../components/test-analytics/summary-cards/MetricHeader';
import '@testing-library/jest-dom';

describe('MetricHeader', () => {
  const defaultProps = {
    title: 'Test Metric',
    tooltip: 'This is a tooltip'
  };

  it('renders with title', () => {
    render(<MetricHeader {...defaultProps} />);
    expect(screen.getByText('Test Metric')).toBeInTheDocument();
  });

  it('shows tooltip on hover', () => {
    render(<MetricHeader {...defaultProps} />);
    
    const tooltipTrigger = screen.getByTestId('info-icon');
    expect(tooltipTrigger).toBeInTheDocument();
    
    // Hover over the tooltip container
    fireEvent.mouseEnter(tooltipTrigger.closest('div')!);
    
    // Check if tooltip content appears
    expect(screen.getByText('This is a tooltip')).toBeInTheDocument();
  });

  it('applies correct styling', () => {
    render(<MetricHeader {...defaultProps} />);
    
    const header = screen.getByText('Test Metric').closest('div');
    expect(header).toHaveClass('flex', 'items-center', 'gap-2');
    
    const title = screen.getByText('Test Metric');
    expect(title).toHaveClass('text-sm', 'font-medium', 'text-muted-foreground', 'mb-1');
  });
}); 