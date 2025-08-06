import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ErrorDisplay } from './ErrorDisplay';
import { createApiError } from '../../utils/apiUtils';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: undefined
  };

  public static getDerivedStateFromError(error: Error): State {
    console.log('ErrorBoundary caught error:', error);
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error details:', error);
    
    // Check if it's a React Query error
    if (error.message.includes('useContext') || error.message.includes('QueryClient')) {
      console.error('React Query error detected. This could be due to:');
      console.error('1. Missing QueryClientProvider');
      console.error('2. Incompatible React Query versions');
      console.error('3. Hook called outside of component');
    }
    
    console.error('Component stack:', errorInfo.componentStack);
  }

  public render() {
    if (this.state.hasError) {
      const apiError = createApiError({
        message: this.state.error?.message || 'Unknown error occurred',
        name: this.state.error?.name || 'Error',
        stack: this.state.error?.stack
      });
      
      return (
        <div className="max-w-2xl mx-auto my-8 p-6 bg-white rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Application Error</h2>
          <ErrorDisplay error={apiError} title="Something went wrong" />
          <div className="mt-4 p-4 bg-gray-100 rounded">
            <h3 className="font-semibold">Error Details:</h3>
            <p className="font-mono text-sm">{this.state.error?.message}</p>
            {this.state.error?.stack && (
              <details className="mt-2">
                <summary className="cursor-pointer text-blue-600">Stack Trace</summary>
                <pre className="mt-2 p-2 bg-gray-200 rounded overflow-x-auto text-xs">
                  {this.state.error.stack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
} 