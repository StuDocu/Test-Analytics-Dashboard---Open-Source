import { renderHook } from '@testing-library/react';
import { useTestDurations } from '../../hooks/useTestDurations';
import type { TestSuite, TestData } from 'test-analytics-api/generated/models';

// Helper function to create mock test data
const createMockTest = (
  name: string,
  options: {
    passRate?: number;
    duration?: number;
    skipped?: boolean;
    flaky?: boolean;
    tags?: string[];
  } = {}
): TestData => ({
  id: `test-${name}`,
  name,
  passRate: options.passRate ?? 100,
  duration: options.duration ?? 1000,
  skipped: options.skipped ?? false,
  flaky: options.flaky ?? false,
  tags: options.tags ?? [],
  status: options.skipped ? 'skipped' : options.flaky ? 'failed' : 'passed',
  timestamp: new Date().toISOString()
});

// Helper function to create mock test suite
const createMockSuite = (
  name: string,
  options: {
    tests?: TestData[];
    tags?: string[];
  } = {}
): TestSuite => ({
  id: `suite-${name}`,
  name,
  tests: options.tests ?? [],
  tags: options.tags ?? [],
  passRate: 100,
  duration: options.tests?.reduce((sum, test) => sum + test.duration, 0) ?? 0,
  stability: 100,
  skipped: false
});

describe('useTestDurations', () => {
  it('returns empty array when no test suites provided', () => {
    const { result } = renderHook(() => useTestDurations(undefined));
    expect(result.current).toEqual([]);
  });

  it('returns empty array when test suites is empty array', () => {
    const { result } = renderHook(() => useTestDurations([]));
    expect(result.current).toEqual([]);
  });

  it('correctly processes a single test suite with one test', () => {
    const testSuite = createMockSuite('Suite 1', {
      tests: [
        createMockTest('Test 1', { duration: 2000, tags: ['tag1'] })
      ],
      tags: ['suite-tag']
    });

    const { result } = renderHook(() => useTestDurations([testSuite]));
    
    expect(result.current).toEqual([
      {
        name: 'Test 1',
        duration: 2000,
        status: 'PASSED',
        tags: ['tag1']
      }
    ]);
  });

  it('correctly processes multiple test suites with multiple tests', () => {
    const testSuites = [
      createMockSuite('Suite 1', {
        tests: [
          createMockTest('Test 1', { duration: 1000, tags: ['fast'] }),
          createMockTest('Test 2', { duration: 2000, tags: ['medium'] })
        ],
        tags: ['suite1']
      }),
      createMockSuite('Suite 2', {
        tests: [
          createMockTest('Test 3', { duration: 3000, tags: ['slow'] })
        ],
        tags: ['suite2']
      })
    ];

    const { result } = renderHook(() => useTestDurations(testSuites));
    
    expect(result.current).toEqual([
      {
        name: 'Test 1',
        duration: 1000,
        status: 'PASSED',
        tags: ['fast']
      },
      {
        name: 'Test 2',
        duration: 2000,
        status: 'PASSED',
        tags: ['medium']
      },
      {
        name: 'Test 3',
        duration: 3000,
        status: 'PASSED',
        tags: ['slow']
      }
    ]);
  });

  it('correctly handles flaky tests', () => {
    const testSuite = createMockSuite('Suite 1', {
      tests: [
        createMockTest('Flaky Test', { 
          passRate: 50, 
          duration: 1000, 
          flaky: true,
          tags: ['flaky'] 
        })
      ]
    });

    const { result } = renderHook(() => useTestDurations([testSuite]));
    
    expect(result.current).toEqual([
      {
        name: 'Flaky Test',
        duration: 1000,
        status: 'FLAKY',
        tags: ['flaky']
      }
    ]);
  });

  it('correctly handles skipped tests', () => {
    const testSuite = createMockSuite('Suite 1', {
      tests: [
        createMockTest('Skipped Test', { 
          passRate: 0, 
          duration: 0, 
          skipped: true,
          tags: ['skipped'] 
        })
      ]
    });

    const { result } = renderHook(() => useTestDurations([testSuite]));
    
    expect(result.current).toEqual([
      {
        name: 'Skipped Test',
        duration: 0,
        status: 'SKIPPED',
        tags: ['skipped']
      }
    ]);
  });

  it('correctly handles failed tests', () => {
    const testSuite = createMockSuite('Suite 1', {
      tests: [
        createMockTest('Failed Test', { 
          passRate: 0, 
          duration: 1000,
          tags: ['failed'] 
        })
      ]
    });

    const { result } = renderHook(() => useTestDurations([testSuite]));
    
    expect(result.current).toEqual([
      {
        name: 'Failed Test',
        duration: 1000,
        status: 'FAILED',
        tags: ['failed']
      }
    ]);
  });

  it('uses suite tags when test has no tags', () => {
    const testSuite = createMockSuite('Suite 1', {
      tests: [
        createMockTest('Test 1', { duration: 1000 })
      ],
      tags: ['suite-tag']
    });

    const { result } = renderHook(() => useTestDurations([testSuite]));
    
    expect(result.current).toEqual([
      {
        name: 'Test 1',
        duration: 1000,
        status: 'PASSED',
        tags: ['suite-tag']
      }
    ]);
  });

  it('handles tests with no tags when suite also has no tags', () => {
    const testSuite = createMockSuite('Suite 1', {
      tests: [
        createMockTest('Test 1', { duration: 1000 })
      ],
      tags: []
    });

    const { result } = renderHook(() => useTestDurations([testSuite]));
    
    expect(result.current).toEqual([
      {
        name: 'Test 1',
        duration: 1000,
        status: 'PASSED',
        tags: []
      }
    ]);
  });
}); 