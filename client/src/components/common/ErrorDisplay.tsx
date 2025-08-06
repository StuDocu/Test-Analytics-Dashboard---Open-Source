import { AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import { ApiError } from '../../types/error';

export interface ErrorDisplayProps {
  title?: string;
  error: string | ApiError | null;
  className?: string;
  retry?: () => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ 
  title = 'Error',
  error,
  className = '',
  retry
}) => {
  const isApiError = error && typeof error === 'object' && 'status' in error;
  const errorMessage = isApiError ? error.message : error;
  const errorDetails = isApiError ? error : null;

  return (
    <div className={`flex items-center justify-center min-h-[400px] ${className}`}>
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-500">
            <AlertCircle className="h-6 w-6" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-gray-700 font-medium">
            {errorMessage || 'An unexpected error occurred. Please try again later.'}
          </p>
          {errorDetails && (
            <div className="text-sm space-y-1 text-gray-500 bg-gray-50 p-3 rounded-md">
              <p>Status: {errorDetails.status}</p>
              {errorDetails.statusCode && <p>Code: {errorDetails.statusCode}</p>}
              <p>Source: {errorDetails.source}</p>
            </div>
          )}
          
          {retry && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={retry}
                className="bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-2 px-4 rounded-md"
              >
                Retry
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}; 