import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  statusCode: number;
  source: string;
  originalError?: any;

  constructor(message: string, statusCode: number = 500, source: string, originalError?: any) {
    super(message);
    this.statusCode = statusCode;
    this.source = source;
    this.originalError = originalError;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  error: any,
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.log('Error handler called with:', { error });

  if (res.headersSent) {
    return next(error);
  }

  try {
    // Ensure we're working with an AppError
    const appError = error instanceof AppError ? error : new AppError(
      error.message || 'Internal Server Error',
      error.statusCode || 500,
      'Unknown',
      error
    );

    const errorResponse = {
      status: 'error',
      message: appError.message,
      source: appError.source,
      details: process.env.NODE_ENV === 'development' ? {
        source: appError.source,
        originalError: appError.originalError?.message,
        stack: appError.stack
      } : undefined
    };

    res.status(appError.statusCode).json(errorResponse);
  } catch (err) {
    console.error('Error in error handler:', err);
    next(error);
  }
}; 