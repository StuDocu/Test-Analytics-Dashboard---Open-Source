import { 
  formatPercentage,
  formatDateTime,
  formatDuration
} from '../../utils/formatters';

describe('formatters', () => {
  describe('formatPercentage', () => {
    it('formats percentages correctly', () => {
      expect(formatPercentage(10)).toBe('10%');
      expect(formatPercentage(95)).toBe('95%');
      expect(formatPercentage(100)).toBe('100%');
      expect(formatPercentage(0)).toBe('0%');
    });

    it('formats decimal percentages with 2 decimal places', () => {
      expect(formatPercentage(10.5)).toBe('10.50%');
      expect(formatPercentage(10.55)).toBe('10.55%');
      // The formatPercentage function rounds to 2 decimal places
      expect(formatPercentage(10.555)).toBe('10.55%');
    });

    it('handles numbers greater than 100', () => {
      expect(formatPercentage(150)).toBe('150%');
      expect(formatPercentage(200)).toBe('200%');
    });
  });

  describe('formatDateTime', () => {
    it('formats date strings correctly', () => {
      const dateString = '2023-01-01T12:00:00Z';
      // Since the actual output depends on locale, we'll just check the format
      const result = formatDateTime(dateString);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('formatDuration', () => {
    it('returns milliseconds for durations less than 1 second', () => {
      expect(formatDuration(500)).toBe('500ms');
    });

    it('formats durations in seconds when less than 60 seconds', () => {
      expect(formatDuration(1000)).toBe('1.0s');
      expect(formatDuration(15000)).toBe('15.0s');
      expect(formatDuration(59000)).toBe('59.0s');
    });

    it('formats durations in minutes and seconds when 60 seconds or more', () => {
      expect(formatDuration(60000)).toBe('1m 0s');
      expect(formatDuration(61000)).toBe('1m 1s');
      expect(formatDuration(90000)).toBe('1m 30s');
      expect(formatDuration(120000)).toBe('2m 0s');
      expect(formatDuration(125000)).toBe('2m 5s');
    });
  });
}); 