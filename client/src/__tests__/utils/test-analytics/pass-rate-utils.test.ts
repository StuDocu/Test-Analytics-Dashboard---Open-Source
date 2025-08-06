import { getDurationColor } from '../../../utils/test-analytics/pass-rate-utils';

describe('getDurationColor', () => {
  it('returns green color for durations under 1 second', () => {
    expect(getDurationColor(500)).toBe('text-green-600');
    expect(getDurationColor(999)).toBe('text-green-600');
  });

  it('returns yellow color for durations between 1 and 3 seconds', () => {
    expect(getDurationColor(1000)).toBe('text-yellow-600');
    expect(getDurationColor(2000)).toBe('text-yellow-600');
    expect(getDurationColor(2999)).toBe('text-yellow-600');
  });

  it('returns red color for durations of 3 seconds or more', () => {
    expect(getDurationColor(3000)).toBe('text-red-600');
    expect(getDurationColor(5000)).toBe('text-red-600');
    expect(getDurationColor(10000)).toBe('text-red-600');
  });

  it('handles edge cases', () => {
    // Zero duration
    expect(getDurationColor(0)).toBe('text-green-600');
    
    // Negative duration (although this shouldn't happen in practice)
    expect(getDurationColor(-1000)).toBe('text-green-600');
    
    // Very large duration
    expect(getDurationColor(1000000)).toBe('text-red-600');
  });
}); 