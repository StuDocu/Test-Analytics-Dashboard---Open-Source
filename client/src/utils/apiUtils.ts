import type { ApiError } from 'test-analytics-api';

export interface PyramidData {
  unitTests: number;
  integrationTests: number;
  apiTests?: number;
  visualTests?: number;
  e2eTests?: number;
}

export interface PyramidSection {
  backend: {
    current: PyramidData;
    ideal: PyramidData;
  };
  frontend: {
    current: PyramidData;
    ideal: PyramidData;
  };
}

// Common type to handle API responses which might be in different formats
type ApiResponse<T> = T | { data: T } | any;

// Safely extract data from various response formats
export function extractData<T>(response: ApiResponse<T>): T {
  if (!response) return {} as T;
  
  // If response is already the expected type (no data wrapper), return it
  if (!('data' in response)) return response as T;
  
  // If response has data property, return that
  if (response.data !== undefined) return response.data as T;
  
  // Fallback to empty object
  return {} as T;
}

// Helper to convert any error to the ApiError format
export function createApiError(error: unknown): ApiError {
  if (!error) {
    return {
      message: 'Unknown error',
      status: 'error',
      source: 'ClientError',
      statusCode: 500,
    };
  }

  if (typeof error === 'string') {
    return {
      message: error,
      status: 'error',
      source: 'ClientError',
      statusCode: 500,
    };
  }

  // For axios errors with response
  if (typeof error === 'object' && error !== null) {
    const errorObj = error as any;
    
    if (errorObj.response) {
      return {
        message: errorObj.response.data?.message || errorObj.message || 'API Error',
        status: 'error',
        source: 'API',
        statusCode: errorObj.response.status || 500,
      };
    }

    return {
      message: errorObj.message || 'Error',
      status: 'error',
      source: errorObj.source || 'ClientError',
      statusCode: errorObj.statusCode || 500,
    };
  }

  return {
    message: 'Unknown error',
    status: 'error',
    source: 'ClientError',
    statusCode: 500,
  };
}

// Export an empty object to ensure this file is treated as a module
export {}; 