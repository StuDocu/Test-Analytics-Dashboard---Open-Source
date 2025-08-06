import React from 'react';
import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/card';

describe('Card Components', () => {
  it('renders Card component with proper styling', () => {
    render(<Card data-testid="card">Card Content</Card>);
    
    const card = screen.getByTestId('card');
    expect(card).toBeInTheDocument();
    expect(card).toHaveClass('bg-white');
    expect(card).toHaveClass('shadow-sm');
    expect(card).toHaveClass('rounded-lg');
    expect(card).toHaveClass('border');
    expect(card).toHaveClass('border-gray-200');
    expect(card).toHaveTextContent('Card Content');
  });

  it('renders CardHeader component correctly', () => {
    render(<CardHeader data-testid="card-header">Header Content</CardHeader>);
    
    const header = screen.getByTestId('card-header');
    expect(header).toBeInTheDocument();
    expect(header).toHaveClass('p-6');
    expect(header).toHaveTextContent('Header Content');
  });

  it('renders CardTitle component correctly', () => {
    render(<CardTitle data-testid="card-title">Title Text</CardTitle>);
    
    const title = screen.getByTestId('card-title');
    expect(title).toBeInTheDocument();
    expect(title).toHaveClass('text-lg');
    expect(title).toHaveClass('font-semibold');
    expect(title).toHaveTextContent('Title Text');
  });

  it('renders CardContent component correctly', () => {
    render(<CardContent data-testid="card-content">Content Text</CardContent>);
    
    const content = screen.getByTestId('card-content');
    expect(content).toBeInTheDocument();
    expect(content).toHaveClass('p-6');
    expect(content).toHaveClass('pt-0');
    expect(content).toHaveTextContent('Content Text');
  });

  it('renders a complete card with all components', () => {
    render(
      <Card data-testid="complete-card">
        <CardHeader>
          <CardTitle>Card Title</CardTitle>
        </CardHeader>
        <CardContent>Card Content</CardContent>
      </Card>
    );
    
    const card = screen.getByTestId('complete-card');
    expect(card).toBeInTheDocument();
    expect(screen.getByText('Card Title')).toBeInTheDocument();
    expect(screen.getByText('Card Content')).toBeInTheDocument();
  });

  it('applies custom className to all components', () => {
    render(
      <>
        <Card className="custom-card" data-testid="custom-card">Card</Card>
        <CardHeader className="custom-header" data-testid="custom-header">Header</CardHeader>
        <CardTitle className="custom-title" data-testid="custom-title">Title</CardTitle>
        <CardContent className="custom-content" data-testid="custom-content">Content</CardContent>
      </>
    );

    expect(screen.getByTestId('custom-card')).toHaveClass('custom-card');
    expect(screen.getByTestId('custom-header')).toHaveClass('custom-header');
    expect(screen.getByTestId('custom-title')).toHaveClass('custom-title');
    expect(screen.getByTestId('custom-content')).toHaveClass('custom-content');
  });
}); 