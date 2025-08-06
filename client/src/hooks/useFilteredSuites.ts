import { useMemo } from 'react';
import type { TestSuite } from 'test-analytics-api/generated/models';

/**
 * Custom hook to filter test suites based on tags and search query
 */
export function useFilteredSuites(
  sortedSuites: TestSuite[],
  selectedTags: Set<string>, 
  searchQuery: string,
  expandedSuites: Set<string>,
  setExpandedSuites: (expandedSuites: Set<string>) => void
) {
  const filteredSuites = useMemo(() => {
    if (selectedTags.size === 0 && !searchQuery) return sortedSuites;
    
    return sortedSuites.filter(suite => {
      // Filter by tags if any are selected
      if (selectedTags.size > 0) {
        const suiteTags = new Set((suite as any).tags ?? []);
        const suiteHasTag = Array.from(selectedTags).some(tag => suiteTags.has(tag));
        
        const testsHaveTag = suite.tests.some(test => 
          Array.from(selectedTags).some(tag => 
            new Set((test).tags ?? []).has(tag)
          )
        );
        
        if (!(suiteHasTag || testsHaveTag)) {
          return false;
        }
      }
      
      // Filter by search query if one exists
      if (searchQuery) {
        const searchLower = searchQuery.toLowerCase();
        // Check if suite name matches
        if (suite.name.toLowerCase().includes(searchLower)) {
          return true;
        }
        // Check if any test name matches
        const hasMatchingTest = suite.tests.some(test => 
          test.name.toLowerCase().includes(searchLower)
        );
        
        // Auto-expand suites with matching tests
        if (hasMatchingTest && !expandedSuites.has(suite.name)) {
          setExpandedSuites(new Set([...Array.from(expandedSuites), suite.name]));
        }
        
        return hasMatchingTest;
      }
      
      return true;
    });
  }, [sortedSuites, selectedTags, searchQuery, expandedSuites, setExpandedSuites]);

  return filteredSuites;
}

export default useFilteredSuites; 