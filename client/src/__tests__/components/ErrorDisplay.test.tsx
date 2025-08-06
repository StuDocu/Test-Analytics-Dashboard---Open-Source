import React from 'react';
import { render, screen } from '@testing-library/react';
import { ErrorDisplay } from '../../components/common/ErrorDisplay';

describe('ErrorDisplay', () => {
  it('renders with error title and message', () => {
    const errorProps = {
      title: 'Test Error Title',
      error: 'This is a test error message'
    };
    
    render(<ErrorDisplay {...errorProps} />);
    
    expect(screen.getByText(errorProps.title)).toBeInTheDocument();
    expect(screen.getByText(errorProps.error)).toBeInTheDocument();
  });
  
  it('renders with default title when not provided', () => {
    render(<ErrorDisplay error="Error message only" />);
    
    // Should show default title
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('Error message only')).toBeInTheDocument();
  });
  
  it('renders with API error object', () => {
    const apiError = {
      message: 'API Error occurred',
      status: 'error',
      statusCode: 500,
      source: 'test-api'
    };
    
    render(<ErrorDisplay error={apiError} />);
    
    expect(screen.getByText('API Error occurred')).toBeInTheDocument();
    expect(screen.getByText('Status: error')).toBeInTheDocument();
    expect(screen.getByText('Code: 500')).toBeInTheDocument();
    expect(screen.getByText('Source: test-api')).toBeInTheDocument();
  });
}); 