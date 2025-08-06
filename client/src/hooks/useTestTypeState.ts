import { useState } from 'react';

export type TestType = 'e2e' | 'integration' | 'backend';

/**
 * Custom hook to manage separate state for each test type (e2e and integration)
 */
export function useTestTypeState<T>(
  e2eInitialState: T,
  integrationInitialState: T = e2eInitialState,
  testType: TestType = 'e2e'
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [e2eState, setE2EState] = useState<T>(e2eInitialState);
  const [integrationState, setIntegrationState] = useState<T>(integrationInitialState);
  const [backendState, setBackendState] = useState<T>(e2eInitialState);

  switch (testType) {
    case 'integration':
      return [integrationState, setIntegrationState];
    case 'backend':
      return [backendState, setBackendState];
    default:
      return [e2eState, setE2EState];
  }
}

/**
 * Custom hook to manage all test type related state
 */
export function useTestTypeStates(testType: TestType = 'e2e') {
  const [sortField, setSortField] = useTestTypeState<string>('name', 'name', testType);
  const [sortOrder, setSortOrder] = useTestTypeState<'asc' | 'desc'>('desc', 'desc', testType);
  const [selectedTags, setSelectedTags] = useTestTypeState<Set<string>>(new Set(), new Set(), testType);
  const [searchQuery, setSearchQuery] = useTestTypeState<string>('', '', testType);
  const [expandedSuites, setExpandedSuites] = useTestTypeState<Set<string>>(new Set(), new Set(), testType);

  return {
    sortField,
    setSortField,
    sortOrder,
    setSortOrder,
    selectedTags,
    setSelectedTags,
    searchQuery,
    setSearchQuery,
    expandedSuites,
    setExpandedSuites,
  };
}

export default useTestTypeStates; 