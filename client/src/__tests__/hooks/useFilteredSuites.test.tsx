import { renderHook } from '@testing-library/react';
import { useFilteredSuites } from '../../hooks/useFilteredSuites';
import type { TestSuite } from 'test-analytics-api/generated/models';

// Create mock test data
const createMockTest = (name: string, tags: string[] = []) => ({
  id: `test-${name}`,
  name,
  passRate: 100,
  duration: 1000,
  status: 'passed',
  skipped: false,
  flaky: false,
  tags
});

// Create mock test suites
const createMockSuite = (name: string, options: {
  tests?: any[];
  tags?: string[];
}): TestSuite => ({
  id: `suite-${name}`,
  name,
  tests: options.tests || [],
  passRate: 100,
  duration: 1000,
  stability: 100,
  skipped: false,
  tags: options.tags || [],
});

describe('useFilteredSuites', () => {
  // Create mock suites with different tags for testing
  const mockTestSuites: TestSuite[] = [
    createMockSuite('Frontend Suite', { 
      tests: [
        createMockTest('Login Test', ['frontend', 'auth']),
        createMockTest('Registration Test', ['frontend', 'auth'])
      ],
      tags: ['frontend']
    }),
    createMockSuite('Backend Suite', { 
      tests: [
        createMockTest('API Test', ['backend', 'api']),
        createMockTest('Database Test', ['backend', 'database'])
      ],
      tags: ['backend']
    }),
    createMockSuite('E2E Suite', { 
      tests: [
        createMockTest('User Journey Test', ['e2e', 'frontend', 'backend']),
        createMockTest('Checkout Test', ['e2e', 'payment'])
      ],
      tags: ['e2e']
    })
  ];

  it('should return all suites when no filters are applied', () => {
    const mockExpandedSuites = new Set<string>();
    const mockSetExpandedSuites = jest.fn();
    
    const { result } = renderHook(() => useFilteredSuites(
      mockTestSuites,
      new Set<string>(),
      '',
      mockExpandedSuites,
      mockSetExpandedSuites
    ));
    
    expect(result.current.length).toBe(3);
    expect(result.current[0].name).toBe('Frontend Suite');
    expect(result.current[1].name).toBe('Backend Suite');
    expect(result.current[2].name).toBe('E2E Suite');
  });

  it('should filter suites by tags on the suite level', () => {
    const mockExpandedSuites = new Set<string>();
    const mockSetExpandedSuites = jest.fn();
    
    const { result } = renderHook(() => useFilteredSuites(
      mockTestSuites,
      new Set(['frontend']),
      '',
      mockExpandedSuites,
      mockSetExpandedSuites
    ));
    
    // 'frontend' tag appears in both 'Frontend Suite' and 'E2E Suite' (User Journey Test)
    expect(result.current.length).toBe(2);
    
    // Check that both suites are included
    const suiteNames = result.current.map(suite => suite.name);
    expect(suiteNames).toContain('Frontend Suite');
    expect(suiteNames).toContain('E2E Suite');
  });

  it('should filter suites by tags on the test level', () => {
    const mockExpandedSuites = new Set<string>();
    const mockSetExpandedSuites = jest.fn();
    
    const { result } = renderHook(() => useFilteredSuites(
      mockTestSuites,
      new Set(['auth']),
      '',
      mockExpandedSuites,
      mockSetExpandedSuites
    ));
    
    expect(result.current.length).toBe(1);
    expect(result.current[0].name).toBe('Frontend Suite');
  });

  it('should filter suites by tags that appear in multiple suites', () => {
    const mockExpandedSuites = new Set<string>();
    const mockSetExpandedSuites = jest.fn();
    
    const { result } = renderHook(() => useFilteredSuites(
      mockTestSuites,
      new Set(['frontend']),
      '',
      mockExpandedSuites,
      mockSetExpandedSuites
    ));
    
    // 'frontend' tag appears in Frontend Suite and in E2E Suite > User Journey Test
    expect(result.current.length).toBe(2);
    const suiteNames = result.current.map(suite => suite.name);
    expect(suiteNames).toContain('Frontend Suite');
    expect(suiteNames).toContain('E2E Suite');
  });

  it('should filter suites by search query in suite name', () => {
    const mockExpandedSuites = new Set<string>();
    const mockSetExpandedSuites = jest.fn();
    
    const { result } = renderHook(() => useFilteredSuites(
      mockTestSuites,
      new Set<string>(),
      'Backend',
      mockExpandedSuites,
      mockSetExpandedSuites
    ));
    
    expect(result.current.length).toBe(1);
    expect(result.current[0].name).toBe('Backend Suite');
  });

  it('should filter suites by search query in test name', () => {
    const mockExpandedSuites = new Set<string>();
    const mockSetExpandedSuites = jest.fn();
    
    const { result } = renderHook(() => useFilteredSuites(
      mockTestSuites,
      new Set<string>(),
      'Database',
      mockExpandedSuites,
      mockSetExpandedSuites
    ));
    
    expect(result.current.length).toBe(1);
    expect(result.current[0].name).toBe('Backend Suite');
  });

  it('should auto-expand suites with tests matching the search query', () => {
    const mockExpandedSuites = new Set<string>();
    const mockSetExpandedSuites = jest.fn();
    
    renderHook(() => useFilteredSuites(
      mockTestSuites,
      new Set<string>(),
      'Checkout',
      mockExpandedSuites,
      mockSetExpandedSuites
    ));
    
    // Should auto-expand the suite that contains 'Checkout Test'
    expect(mockSetExpandedSuites).toHaveBeenCalled();
    const newExpandedSuites = mockSetExpandedSuites.mock.calls[0][0];
    expect(newExpandedSuites.has('E2E Suite')).toBe(true);
  });

  it('should combine tag filtering and search query', () => {
    const mockExpandedSuites = new Set<string>();
    const mockSetExpandedSuites = jest.fn();
    
    const { result } = renderHook(() => useFilteredSuites(
      mockTestSuites,
      new Set(['e2e']),
      'Checkout',
      mockExpandedSuites,
      mockSetExpandedSuites
    ));
    
    expect(result.current.length).toBe(1);
    expect(result.current[0].name).toBe('E2E Suite');
  });
}); 