import { useMemo } from 'react';
import type { TestSuite } from 'test-analytics-api/generated/models';
import { useTestTypeState, TestType } from './useTestTypeState';

export type SortField = 'name' | 'passRate' | 'duration' | 'stability' | 'tags';
export type SortOrder = 'asc' | 'desc';


/**
 * Custom hook to manage sorting of test suites
 */
export function useSortedSuites(testSuites: TestSuite[], isFlaky: (suite: TestSuite) => boolean, testType: TestType = 'e2e') {
  const [sortField, setSortField] = useTestTypeState<SortField>('stability', 'stability', testType);
  const [sortOrder, setSortOrder] = useTestTypeState<SortOrder>('desc', 'desc', testType);

  const handleSort = (field: SortField) => {
    if (field === sortField) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const sortSuites = (suites: TestSuite[], field: SortField, order: SortOrder) => {
    return [...suites].sort((a, b) => {
      const multiplier = order === 'asc' ? 1 : -1;
      
      // For stability field, we have a strict order regardless of asc/desc:
      // 1. Flaky tests (non-skipped tests with stability < 100%)
      // 2. Stable tests (non-skipped tests with stability = 100%)
      // 3. Skipped tests (always last)
      if (field === 'stability') {
        // Check if either suite is fully skipped
        const aSkipped = a.tests.every(test => test.skipped);
        const bSkipped = b.tests.every(test => test.skipped);
        
        // ALWAYS put skipped tests at the end, regardless of sort order
        if (aSkipped !== bSkipped) {
          return aSkipped ? 1 : -1; // This ignores multiplier intentionally
        }
        
        // If neither is skipped, check flakiness
        if (!aSkipped && !bSkipped) {
          const aIsFlaky = isFlaky(a);
          const bIsFlaky = isFlaky(b);
          
          // ALWAYS put flaky tests first, regardless of sort order
          if (aIsFlaky !== bIsFlaky) {
            return aIsFlaky ? -1 : 1; // This ignores multiplier intentionally
          }
          
          // If both have the same flakiness status, then use the multiplier for stability value
          if (a.stability !== b.stability) {
            return multiplier * (a.stability - b.stability);
          }
        }
        
        // If all else is equal, sort by name
        return a.name.localeCompare(b.name);
      }
      
      // For other sort fields, use the normal logic
      switch (field) {
        case 'name':
          return multiplier * a.name.localeCompare(b.name);
        case 'passRate': {
          // Handle skipped tests
          if (a.skipped !== b.skipped) {
            return multiplier * (a.skipped ? 1 : -1);
          }

          // If neither is skipped, compare stability
          if (!a.skipped && !b.skipped && a.stability !== b.stability) {
            return multiplier * (a.stability - b.stability);
          }
          
          // If both are skipped or have same stability, sort by pass rate
          return multiplier * (a.passRate - b.passRate);
        }
        case 'duration':
          return multiplier * (a.duration - b.duration);
        case 'tags':
          const aTags = Array.from(new Set((a as any).tags || [])).sort().join(',');
          const bTags = Array.from(new Set((b as any).tags || [])).sort().join(',');
          return multiplier * aTags.localeCompare(bTags);
        default:
          return 0;
      }
    });
  };

  const sortedSuites = useMemo(() => {
    // Make a defensive copy of the test suites to avoid modification during sorting
    const suitesToSort = [...testSuites];
    
    // Perform the sort
    const sorted = sortSuites(suitesToSort, sortField, sortOrder);
    
    return sorted;
  }, [testSuites, sortField, sortOrder, isFlaky]);

  return {
    sortField,
    sortOrder,
    sortedSuites,
    handleSort
  };
}

export default useSortedSuites; 