import React from 'react';
import { Loader2 } from 'lucide-react';

const loadingMessages = [
  'Initializing test analytics...',
  'Fetching test results...',
  'Processing test data...',
  'Analyzing test metrics...',
  'Calculating pass rates...',
  'Processing test durations...',
  'Aggregating test statistics...',
  'Generating insights...',
  'Preparing visualization...'
];

interface LoadingSpinnerProps {
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message }) => {
  const [messageIndex, setMessageIndex] = React.useState(0);
  const [isVisible, setIsVisible] = React.useState(true);

  React.useEffect(() => {
    const messageInterval = setInterval(() => {
      setIsVisible(false);
      setTimeout(() => {
        setMessageIndex((current) => (current + 1) % loadingMessages.length);
        setIsVisible(true);
      }, 150); // Wait for fade out before changing message
    }, 1000); // Change message every second

    return () => clearInterval(messageInterval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <div className="relative">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
        <div className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2">
          <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></div>
          <div className="relative inline-flex rounded-full h-4 w-4 bg-blue-500"></div>
        </div>
      </div>
      <div className="text-center space-y-2">
        <p 
          className={`text-lg font-medium text-gray-700 transition-opacity duration-150 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {message ?? loadingMessages[messageIndex]}
        </p>
        <p className="text-sm text-gray-500">
          Please wait while we process your request
        </p>
      </div>
    </div>
  );
}; 