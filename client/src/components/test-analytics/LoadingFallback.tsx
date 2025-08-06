import React from 'react';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface LoadingFallbackProps {
  message?: string;
}

export const LoadingFallback: React.FC<LoadingFallbackProps> = ({ 
  message = "Loading test analytics data..." 
}) => (
  <div className="relative min-h-[400px]">
    <div data-testid="loading-container" className="absolute inset-0 flex items-center justify-center">
      <LoadingSpinner message={message} />
    </div>
  </div>
); 