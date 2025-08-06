import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CustomTooltip } from '../../components/common/CustomTooltip';

describe('CustomTooltip', () => {
  it('renders the info icon', () => {
    render(
      <CustomTooltip content="Test tooltip content">
        <div>Tooltip trigger</div>
      </CustomTooltip>
    );
    
    // Find the tooltip trigger
    const tooltipTrigger = screen.getByText('Tooltip trigger');
    expect(tooltipTrigger).toBeInTheDocument();
  });
  
  it('does not show tooltip content initially', () => {
    render(
      <CustomTooltip content="Test tooltip content">
        <div>Tooltip trigger</div>
      </CustomTooltip>
    );
    
    // Try to find the tooltip content (should not be visible)
    const tooltipText = screen.queryByText('Test tooltip content');
    expect(tooltipText).not.toBeInTheDocument();
  });
  
  it('shows tooltip content on mouse enter and hides on mouse leave', () => {
    render(
      <CustomTooltip content="Test tooltip content">
        <div>Tooltip trigger</div>
      </CustomTooltip>
    );
    
    // Get the tooltip trigger
    const tooltipTrigger = screen.getByText('Tooltip trigger');
    expect(tooltipTrigger).toBeInTheDocument();
    
    // Initially tooltip should not be visible
    expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument();
    
    // Simulate mouse enter
    fireEvent.mouseEnter(tooltipTrigger);
    
    // Now tooltip should be visible
    const tooltipText = screen.getByText('Test tooltip content');
    expect(tooltipText).toBeInTheDocument();
    
    // Check that tooltip is in a div with expected classes
    const tooltipDiv = tooltipText.closest('div');
    expect(tooltipDiv).toHaveClass('text-white', 'bg-gray-900');
    
    // Simulate mouse leave
    fireEvent.mouseLeave(tooltipTrigger);
    
    // Tooltip should be hidden again
    expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument();
  });
  
  it('applies expected styling to the tooltip', () => {
    render(
      <CustomTooltip content="Test tooltip content">
        <div>Tooltip trigger</div>
      </CustomTooltip>
    );
    
    // Get the tooltip trigger
    const tooltipTrigger = screen.getByText('Tooltip trigger');
    
    // Show the tooltip
    fireEvent.mouseEnter(tooltipTrigger);
    
    // Find the tooltip content
    const tooltipContent = screen.getByText('Test tooltip content');
    expect(tooltipContent).toBeInTheDocument();
    
    // Check the parent div for the expected classes
    const tooltipDiv = tooltipContent.closest('div');
    expect(tooltipDiv).toHaveClass('absolute', 'z-50', 'bg-gray-900', 'text-white');
  });
}); 