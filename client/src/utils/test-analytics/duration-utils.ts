import type { TestDurationDataItem } from '../../hooks/useTestDurations';

export const calculateAverageDuration = (
  averageDurationPerTest?: number,
  testDurations?: TestDurationDataItem[]
): number => {
  if (averageDurationPerTest !== undefined) return averageDurationPerTest / 1000;
  if (testDurations?.length) {
    return testDurations.reduce((sum, item) => sum + item.duration, 0) / testDurations.length / 1000;
  }
  return 0;
}; 