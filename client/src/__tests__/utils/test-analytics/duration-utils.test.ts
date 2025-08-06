import { calculateAverageDuration } from '../../../utils/test-analytics/duration-utils';
import type { TestDurationDataItem } from '../../../hooks/useTestDurations';

describe('calculateAverageDuration', () => {
  it('returns 0 when no data is provided', () => {
    expect(calculateAverageDuration(undefined, undefined)).toBe(0);
  });

  it('uses averageDurationPerTest when provided', () => {
    const averageDurationPerTest = 5000; // 5 seconds in milliseconds
    expect(calculateAverageDuration(averageDurationPerTest, undefined)).toBe(5);
  });

  it('calculates average from testDurations when averageDurationPerTest is not provided', () => {
    const testDurations: TestDurationDataItem[] = [
      { name: 'Test 1', duration: 1000, status: 'PASSED', tags: [] },
      { name: 'Test 2', duration: 2000, status: 'PASSED', tags: [] },
      { name: 'Test 3', duration: 3000, status: 'PASSED', tags: [] }
    ];
    // Average should be (1000 + 2000 + 3000) / 3 / 1000 = 2 seconds
    expect(calculateAverageDuration(undefined, testDurations)).toBe(2);
  });

  it('returns 0 when testDurations array is empty', () => {
    expect(calculateAverageDuration(undefined, [])).toBe(0);
  });

  it('prefers averageDurationPerTest over testDurations when both are provided', () => {
    const averageDurationPerTest = 5000; // 5 seconds in milliseconds
    const testDurations: TestDurationDataItem[] = [
      { name: 'Test 1', duration: 1000, status: 'PASSED', tags: [] },
      { name: 'Test 2', duration: 2000, status: 'PASSED', tags: [] }
    ];
    // Should use averageDurationPerTest instead of calculating from testDurations
    expect(calculateAverageDuration(averageDurationPerTest, testDurations)).toBe(5);
  });

  it('handles large duration values correctly', () => {
    const testDurations: TestDurationDataItem[] = [
      { name: 'Test 1', duration: 60000, status: 'PASSED', tags: [] }, // 1 minute
      { name: 'Test 2', duration: 120000, status: 'PASSED', tags: [] } // 2 minutes
    ];
    // Average should be (60000 + 120000) / 2 / 1000 = 90 seconds
    expect(calculateAverageDuration(undefined, testDurations)).toBe(90);
  });

  it('handles decimal precision correctly', () => {
    const testDurations: TestDurationDataItem[] = [
      { name: 'Test 1', duration: 1500, status: 'PASSED', tags: [] }, // 1.5 seconds
      { name: 'Test 2', duration: 2500, status: 'PASSED', tags: [] } // 2.5 seconds
    ];
    // Average should be (1500 + 2500) / 2 / 1000 = 2 seconds
    expect(calculateAverageDuration(undefined, testDurations)).toBe(2);
  });
}); 