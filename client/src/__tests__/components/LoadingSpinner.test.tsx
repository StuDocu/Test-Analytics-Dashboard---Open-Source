import React from 'react';
import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders with default loading message', () => {
    render(<LoadingSpinner />);
    
    // Check if spinner SVG is in the document
    const spinnerElement = screen.getByText('Please wait while we process your request');
    expect(spinnerElement).toBeInTheDocument();
    
    // Verify that an initial loading message appears (one of the rotating messages)
    const messageElement = screen.getByText(/Initializing test analytics/i);
    expect(messageElement).toBeInTheDocument();
  });

  it('renders with custom message when provided', () => {
    const customMessage = 'Loading test data...';
    render(<LoadingSpinner message={customMessage} />);
    
    // Verify the custom message is displayed
    const messageElement = screen.getByText(customMessage);
    expect(messageElement).toBeInTheDocument();
  });
}); 