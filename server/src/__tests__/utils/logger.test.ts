import fs from 'fs';

// Mock fs module
jest.mock('fs', () => ({
  appendFileSync: jest.fn(),
  writeFileSync: jest.fn(),
}));

// Mock path.join to return a predictable path
jest.mock('path', () => ({
  join: jest.fn(() => '/mocked/test-processing.log'),
}));

// Import after mocking
import { logger } from '../../utils/logger';

describe('Logger Utility', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('should log a message with timestamp', () => {
    // Create a fixed date for testing
    const fixedDate = new Date('2023-01-01T00:00:00Z');
    jest.spyOn(global, 'Date').mockImplementation(() => fixedDate);

    logger.log('Test message');

    expect(fs.appendFileSync).toHaveBeenCalledTimes(1);
    expect(fs.appendFileSync).toHaveBeenCalledWith(
      '/mocked/test-processing.log',
      expect.stringContaining('[2023-01-01T00:00:00.000Z] Test message')
    );
  });

  it('should log a message with data when provided', () => {
    const fixedDate = new Date('2023-01-01T00:00:00Z');
    jest.spyOn(global, 'Date').mockImplementation(() => fixedDate);
    
    const testData = { name: 'test', value: 42 };
    logger.log('Data log', testData);

    expect(fs.appendFileSync).toHaveBeenCalledTimes(1);
    expect(fs.appendFileSync).toHaveBeenCalledWith(
      '/mocked/test-processing.log',
      expect.stringContaining('Data log')
    );
    expect(fs.appendFileSync).toHaveBeenCalledWith(
      '/mocked/test-processing.log',
      expect.stringContaining(JSON.stringify(testData, null, 2))
    );
  });

  it('should clear the log file', () => {
    logger.clear();

    expect(fs.writeFileSync).toHaveBeenCalledTimes(1);
    expect(fs.writeFileSync).toHaveBeenCalledWith('/mocked/test-processing.log', '');
  });
}); 