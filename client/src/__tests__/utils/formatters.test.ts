import { 
  formatDuration,
  formatDateTime, 
  getStatusColor,
  formatPercentage
} from '../../utils/formatters';

describe('formatters', () => {
  describe('formatDuration', () => {
    it('formats milliseconds correctly', () => {
      expect(formatDuration(500)).toBe('500ms');
    });

    it('formats seconds correctly', () => {
      expect(formatDuration(1500)).toBe('1.5s');
    });

    it('formats minutes and seconds correctly', () => {
      expect(formatDuration(125000)).toBe('2m 5s');
    });
  });

  describe('formatDateTime', () => {
    it('formats date string to locale string', () => {
      // Mock Date.prototype.toLocaleString
      const originalToLocaleString = Date.prototype.toLocaleString;
      Date.prototype.toLocaleString = jest.fn(() => 'January 1, 2023, 12:00:00 PM');
      
      expect(formatDateTime('2023-01-01T12:00:00Z')).toBe('January 1, 2023, 12:00:00 PM');
      
      // Restore original method
      Date.prototype.toLocaleString = originalToLocaleString;
    });
  });

  describe('getStatusColor', () => {
    it('returns green color for passed status', () => {
      expect(getStatusColor('passed')).toBe('text-green-500');
    });

    it('returns red color for failed status', () => {
      expect(getStatusColor('failed')).toBe('text-red-500');
    });

    it('returns yellow color for skipped status', () => {
      expect(getStatusColor('skipped')).toBe('text-yellow-500');
    });
  });

  describe('formatPercentage', () => {
    it('formats integer percentages without decimal places', () => {
      expect(formatPercentage(75)).toBe('75%');
    });

    it('formats decimal percentages with two decimal places', () => {
      expect(formatPercentage(75.5)).toBe('75.50%');
    });
  });
}); 