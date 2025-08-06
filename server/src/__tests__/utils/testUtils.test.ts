import { 
  calculatePassRate, 
  calculateTotalDuration, 
  calculateStability, 
  calculateFlakyTests, 
  formatPercentage, 
  formatTimeToSeconds 
} from '../../utils/testUtils';

import { TestData } from '../../types';

describe('Test Utilities', () => {
  const mockTests: TestData[] = [
    { 
      name: 'Stable Test 1', 
      passRate: 100, 
      duration: 1500, 
      skipped: false, 
      flaky: false, 
      tags: ['unit'] 
    },
    { 
      name: 'Stable Test 2', 
      passRate: 100, 
      duration: 2500, 
      skipped: false, 
      flaky: false, 
      tags: ['unit'] 
    },
    { 
      name: 'Flaky Test', 
      passRate: 50, 
      duration: 3000, 
      skipped: false, 
      flaky: true, 
      tags: ['e2e'] 
    },
    { 
      name: 'Failed Test', 
      passRate: 0, 
      duration: 1000, 
      skipped: false, 
      flaky: false, 
      tags: ['integration'] 
    },
    { 
      name: 'Skipped Test', 
      passRate: 0, 
      duration: 0, 
      skipped: true, 
      flaky: false, 
      tags: ['unit'] 
    }
  ];

  describe('calculatePassRate', () => {
    it('should calculate average pass rate of non-skipped tests', () => {
      const result = calculatePassRate(mockTests);
      // (100 + 100 + 50 + 0) / 4 = 62.5
      expect(result).toBe(62.5);
    });

    it('should return 0 if all tests are skipped', () => {
      const allSkippedTests: TestData[] = [
        { name: 'Skipped 1', passRate: 0, duration: 0, skipped: true, flaky: false, tags: [] },
        { name: 'Skipped 2', passRate: 0, duration: 0, skipped: true, flaky: false, tags: [] }
      ];
      const result = calculatePassRate(allSkippedTests);
      expect(result).toBe(0);
    });

    it('should return 0 if no tests are provided', () => {
      const result = calculatePassRate([]);
      expect(result).toBe(0);
    });
  });

  describe('calculateTotalDuration', () => {
    it('should sum up the duration of all tests', () => {
      const result = calculateTotalDuration(mockTests);
      // 1500 + 2500 + 3000 + 1000 + 0 = 8000
      expect(result).toBe(8000);
    });

    it('should return 0 if no tests are provided', () => {
      const result = calculateTotalDuration([]);
      expect(result).toBe(0);
    });
  });

  describe('calculateStability', () => {
    it('should calculate stability percentage based on non-flaky tests', () => {
      const result = calculateStability(mockTests);
      // 3 stable tests out of 4 non-skipped tests = 75%
      expect(result).toBe(75);
    });

    it('should return 100 if all tests are skipped', () => {
      const allSkippedTests: TestData[] = [
        { name: 'Skipped 1', passRate: 0, duration: 0, skipped: true, flaky: false, tags: [] },
        { name: 'Skipped 2', passRate: 0, duration: 0, skipped: true, flaky: false, tags: [] }
      ];
      const result = calculateStability(allSkippedTests);
      expect(result).toBe(100);
    });

    it('should return 100 if no tests are provided', () => {
      const result = calculateStability([]);
      expect(result).toBe(100);
    });
  });

  describe('calculateFlakyTests', () => {
    it('should count tests with pass rate between 0 and 100', () => {
      const result = calculateFlakyTests(mockTests);
      expect(result).toBe(1); // Only the "Flaky Test" is flaky
    });

    it('should return 0 if no flaky tests are present', () => {
      const noFlakyTests: TestData[] = [
        { name: 'Test 1', passRate: 100, duration: 1000, skipped: false, flaky: false, tags: [] },
        { name: 'Test 2', passRate: 0, duration: 1000, skipped: false, flaky: false, tags: [] }
      ];
      const result = calculateFlakyTests(noFlakyTests);
      expect(result).toBe(0);
    });
  });

  describe('formatPercentage', () => {
    it('should round percentage to two decimal places', () => {
      expect(formatPercentage(75.1234)).toBe(75.12);
      expect(formatPercentage(0.5555)).toBe(0.56);
      expect(formatPercentage(100)).toBe(100);
    });
  });

  describe('formatTimeToSeconds', () => {
    it('should convert milliseconds to seconds with two decimal places', () => {
      expect(formatTimeToSeconds(1500)).toBe(1.5);
      expect(formatTimeToSeconds(1234)).toBe(1.23);
      expect(formatTimeToSeconds(1000)).toBe(1);
    });
  });
}); 