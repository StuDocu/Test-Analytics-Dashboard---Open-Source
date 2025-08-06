import { formatDuration } from '../../utils/timeUtils';

describe('timeUtils', () => {
  describe('formatDuration', () => {
    it('returns "0s" for zero duration', () => {
      expect(formatDuration(0)).toBe('0s');
    });

    it('formats duration in seconds only when less than 60 seconds', () => {
      expect(formatDuration(1000)).toBe('1s');
      expect(formatDuration(15000)).toBe('15s');
      expect(formatDuration(59000)).toBe('59s');
    });

    it('formats duration in minutes and seconds when 60 seconds or more', () => {
      expect(formatDuration(60000)).toBe('1m 0s');
      expect(formatDuration(61000)).toBe('1m 1s');
      expect(formatDuration(90000)).toBe('1m 30s');
      expect(formatDuration(120000)).toBe('2m 0s');
      expect(formatDuration(125000)).toBe('2m 5s');
    });

    it('handles fractional seconds by rounding down', () => {
      expect(formatDuration(1500)).toBe('1s');
      expect(formatDuration(61500)).toBe('1m 1s');
    });

    it('handles large durations', () => {
      expect(formatDuration(3600000)).toBe('60m 0s');
      expect(formatDuration(3661000)).toBe('61m 1s');
    });
  });
}); 