import { AppError } from '../../utils/AppError';

describe('AppError', () => {
  it('should create an error with the correct properties', () => {
    // Arrange
    const message = 'Test error message';
    const statusCode = 404;
    const source = 'TestService';
    
    // Act
    const error = new AppError(message, statusCode, source);
    
    // Assert
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
    expect(error.message).toBe(message);
    expect(error.statusCode).toBe(statusCode);
    expect(error.source).toBe(source);
    expect(error.name).toBe('AppError');
  });

  it('should store the original error when provided', () => {
    // Arrange
    const originalError = new Error('Original error');
    const message = 'Wrapped error message';
    const statusCode = 500;
    const source = 'ErrorHandler';
    
    // Act
    const error = new AppError(message, statusCode, source, originalError);
    
    // Assert
    expect(error.originalError).toBe(originalError);
    expect(error.message).toBe(message); // Maintains the custom message
  });

  it('should have the correct inheritance chain', () => {
    // Arrange & Act
    const error = new AppError('Test', 400, 'Test');
    
    // Assert
    expect(Object.getPrototypeOf(error)).toBe(AppError.prototype);
    expect(Object.getPrototypeOf(Object.getPrototypeOf(error))).toBe(Error.prototype);
  });
}); 