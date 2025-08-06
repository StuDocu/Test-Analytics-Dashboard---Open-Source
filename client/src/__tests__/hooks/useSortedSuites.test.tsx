import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import useSortedSuites, { SortField } from '../../hooks/useSortedSuites';
import { TestSuite } from 'test-analytics-api/generated/models';
import { TestType } from '../../hooks/useTestTypeState';

// Helper functions to create test data
const createMockTest = (name: string, skipped = false, flaky = false) => ({
  id: name,
  name,
  status: 'passed',
  duration: 1000,
  timestamp: '2023-01-01T00:00:00Z',
  tags: [],
  skipped,
  passRate: 100,
  flaky
});

const createMockSuite = (name: string, options: {
  tests?: any[];
  passRate?: number;
  duration?: number;
  stability?: number;
  skipped?: boolean;
  tags?: string[];
}): TestSuite => ({
  id: name,
  name,
  passRate: options.passRate ?? 100,
  duration: options.duration ?? 1000,
  tests: options.tests ?? [createMockTest(`${name}-test`)],
  skipped: options.skipped ?? false,
  tags: options.tags ?? [],
  stability: options.stability ?? 100
});

// Test component that uses the useSortedSuites hook
const SortedSuitesComponent = ({ 
  testSuites, 
  testType 
}: { 
  testSuites: TestSuite[], 
  testType: TestType 
}) => {
  const isFlaky = (suite: TestSuite) => suite.tests.some(test => test.flaky);
  const { sortField, sortOrder, sortedSuites, handleSort } = useSortedSuites(testSuites, isFlaky, testType);
  
  return (
    <div>
      <div data-testid="sort-field">{sortField}</div>
      <div data-testid="sort-order">{sortOrder}</div>
      <div data-testid="suites-count">{sortedSuites.length}</div>
      <div data-testid="first-suite-name">{sortedSuites[0]?.name || 'none'}</div>
      
      <div className="sort-buttons">
        {(['name', 'passRate', 'duration', 'stability', 'tags'] as SortField[]).map(field => (
          <button 
            key={field} 
            data-testid={`sort-${field}`} 
            onClick={() => handleSort(field)}
          >
            Sort by {field}
          </button>
        ))}
      </div>
    </div>
  );
};

describe('useSortedSuites', () => {
  const testSuites: TestSuite[] = [
    createMockSuite('Suite A', { passRate: 90, duration: 2000, stability: 95 }),
    createMockSuite('Suite B', { passRate: 100, duration: 1000, stability: 100 }),
    createMockSuite('Suite C', { 
      passRate: 80, 
      duration: 3000, 
      stability: 90,
      tests: [createMockTest('Test C1', false, true)] // Flaky test
    }),
  ];

  it('should maintain separate sort state for each test type', () => {
    const { rerender } = render(
      <SortedSuitesComponent testSuites={testSuites} testType="e2e" />
    );
    
    // Default sort should be by stability desc
    expect(screen.getByTestId('sort-field')).toHaveTextContent('stability');
    expect(screen.getByTestId('sort-order')).toHaveTextContent('desc');
    
    // Sort by name for e2e
    fireEvent.click(screen.getByTestId('sort-name'));
    expect(screen.getByTestId('sort-field')).toHaveTextContent('name');
    
    // Switch to integration tab
    rerender(<SortedSuitesComponent testSuites={testSuites} testType="integration" />);
    
    // Sort should be default for integration (stability desc)
    expect(screen.getByTestId('sort-field')).toHaveTextContent('stability');
    expect(screen.getByTestId('sort-order')).toHaveTextContent('desc');
    
    // Sort by duration for integration
    fireEvent.click(screen.getByTestId('sort-duration'));
    expect(screen.getByTestId('sort-field')).toHaveTextContent('duration');
    
    // Switch back to e2e tab
    rerender(<SortedSuitesComponent testSuites={testSuites} testType="e2e" />);
    
    // Sort state should still be name for e2e
    expect(screen.getByTestId('sort-field')).toHaveTextContent('name');
    
    // Switch to backend tab
    rerender(<SortedSuitesComponent testSuites={testSuites} testType="backend" />);
    
    // Sort should be default for backend (stability desc)
    expect(screen.getByTestId('sort-field')).toHaveTextContent('stability');
    expect(screen.getByTestId('sort-order')).toHaveTextContent('desc');
  });

  it('should toggle sort order when clicking the same field', () => {
    const { rerender } = render(
      <SortedSuitesComponent testSuites={testSuites} testType="e2e" />
    );
    
    // Default sort should be by stability desc
    expect(screen.getByTestId('sort-field')).toHaveTextContent('stability');
    expect(screen.getByTestId('sort-order')).toHaveTextContent('desc');
    
    // Click stability again to toggle to asc
    fireEvent.click(screen.getByTestId('sort-stability'));
    expect(screen.getByTestId('sort-field')).toHaveTextContent('stability');
    expect(screen.getByTestId('sort-order')).toHaveTextContent('asc');
    
    // Switch to integration tab
    rerender(<SortedSuitesComponent testSuites={testSuites} testType="integration" />);
    
    // Sort should be default for integration (stability desc)
    expect(screen.getByTestId('sort-field')).toHaveTextContent('stability');
    expect(screen.getByTestId('sort-order')).toHaveTextContent('desc');
    
    // Switch back to e2e tab
    rerender(<SortedSuitesComponent testSuites={testSuites} testType="e2e" />);
    
    // Sort order should still be asc for e2e
    expect(screen.getByTestId('sort-field')).toHaveTextContent('stability');
    expect(screen.getByTestId('sort-order')).toHaveTextContent('asc');
  });

  it('should reset sort order to desc when changing sort field', () => {
    render(<SortedSuitesComponent testSuites={testSuites} testType="e2e" />);
    
    // Default sort should be by stability desc
    expect(screen.getByTestId('sort-field')).toHaveTextContent('stability');
    expect(screen.getByTestId('sort-order')).toHaveTextContent('desc');
    
    // Click stability to toggle to asc
    fireEvent.click(screen.getByTestId('sort-stability'));
    expect(screen.getByTestId('sort-order')).toHaveTextContent('asc');
    
    // Click name to change sort field
    fireEvent.click(screen.getByTestId('sort-name'));
    
    // Sort order should reset to desc
    expect(screen.getByTestId('sort-field')).toHaveTextContent('name');
    expect(screen.getByTestId('sort-order')).toHaveTextContent('desc');
  });

  it('should sort flaky tests first when sorting by stability', () => {
    const testSuitesWithFlaky = [
      createMockSuite('Stable Suite', { stability: 100 }),
      createMockSuite('Flaky Suite', { 
        stability: 90,
        tests: [createMockTest('Flaky Test', false, true)]
      }),
      createMockSuite('Skipped Suite', { 
        stability: 0,
        tests: [createMockTest('Skipped Test', true, false)],
        skipped: true
      })
    ];
    
    render(<SortedSuitesComponent testSuites={testSuitesWithFlaky} testType="e2e" />);
    
    // Default sort is by stability desc, flaky tests should come first
    expect(screen.getByTestId('first-suite-name')).toHaveTextContent('Flaky Suite');
    
    // Toggle to asc
    fireEvent.click(screen.getByTestId('sort-stability'));
    
    // Flaky tests should still come first even in asc order
    expect(screen.getByTestId('first-suite-name')).toHaveTextContent('Flaky Suite');
  });
}); 