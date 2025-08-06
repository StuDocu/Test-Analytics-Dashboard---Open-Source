import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from '../../components/common/Modal';

describe('Modal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    title: 'Test Modal',
    children: <div>Modal Content</div>
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders nothing when isOpen is false', () => {
    render(
      <Modal {...defaultProps} isOpen={false}>
        <div>Modal Content</div>
      </Modal>
    );
    
    const modalTitle = screen.queryByText('Test Modal');
    expect(modalTitle).not.toBeInTheDocument();
  });
  
  it('renders modal with title and content when isOpen is true', () => {
    render(<Modal {...defaultProps} />);
    
    // Check if title is rendered
    const modalTitle = screen.getByText('Test Modal');
    expect(modalTitle).toBeInTheDocument();
    
    // Check if content is rendered
    const modalContent = screen.getByText('Modal Content');
    expect(modalContent).toBeInTheDocument();
  });
  
  it('calls onClose when backdrop is clicked', () => {
    const onClose = jest.fn();
    render(<Modal {...defaultProps} onClose={onClose} />);
    
    // Find the backdrop
    const backdrop = document.querySelector('.bg-black\\/30');
    expect(backdrop).toBeInTheDocument();
    
    // Click the backdrop
    if (backdrop) {
      fireEvent.click(backdrop);
      expect(onClose).toHaveBeenCalledTimes(1);
    }
  });
  
  it('calls onClose when close button is clicked', () => {
    const onClose = jest.fn();
    render(<Modal {...defaultProps} onClose={onClose} />);
    
    // Find the close button - should contain an X icon
    const closeButton = document.querySelector('button');
    expect(closeButton).toBeInTheDocument();
    
    // Click the close button
    if (closeButton) {
      fireEvent.click(closeButton);
      expect(onClose).toHaveBeenCalledTimes(1);
    }
  });
  
  it('renders with proper styling', () => {
    render(<Modal {...defaultProps} />);
    
    // Check if backdrop has proper styling
    const backdrop = document.querySelector('.bg-black\\/30');
    expect(backdrop).toHaveClass('fixed');
    expect(backdrop).toHaveClass('inset-0');
    expect(backdrop).toHaveClass('backdrop-blur-sm');
    
    // Check if modal container has proper styling
    const modalContainer = document.querySelector('.bg-white');
    expect(modalContainer).toHaveClass('rounded-lg');
    expect(modalContainer).toHaveClass('shadow-xl');
  });
}); 