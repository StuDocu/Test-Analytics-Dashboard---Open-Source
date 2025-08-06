import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { useTestTypeState, useTestTypeStates, TestType } from '../../hooks/useTestTypeState';

// Test component that uses the useTestTypeState hook
const TestTypeStateComponent = ({ testType }: { testType: TestType }) => {
  const [count, setCount] = useTestTypeState<number>(0, 0, testType);
  
  return (
    <div>
      <div data-testid="count">{count}</div>
      <button data-testid="increment" onClick={() => setCount(c => c + 1)}>Increment</button>
    </div>
  );
};

// Test component that uses the useTestTypeStates hook
const TestTypeStatesComponent = ({ testType }: { testType: TestType }) => {
  const {
    searchQuery,
    setSearchQuery,
    selectedTags,
    setSelectedTags,
    expandedSuites,
    setExpandedSuites
  } = useTestTypeStates(testType);
  
  return (
    <div>
      <div data-testid="search-query">{searchQuery}</div>
      <input 
        data-testid="search-input" 
        value={searchQuery} 
        onChange={(e) => setSearchQuery(e.target.value)} 
      />
      
      <div data-testid="selected-tags-count">{selectedTags.size}</div>
      <button 
        data-testid="add-tag" 
        onClick={() => {
          const newTags = new Set(selectedTags);
          newTags.add(`tag-${newTags.size + 1}`);
          setSelectedTags(newTags);
        }}
      >
        Add Tag
      </button>
      
      <div data-testid="expanded-suites-count">{expandedSuites.size}</div>
      <button 
        data-testid="expand-suite" 
        onClick={() => {
          const newSuites = new Set(expandedSuites);
          newSuites.add(`suite-${newSuites.size + 1}`);
          setExpandedSuites(newSuites);
        }}
      >
        Expand Suite
      </button>
    </div>
  );
};

describe('useTestTypeState', () => {
  it('should maintain separate state for each test type', () => {
    // Render with e2e test type
    const { rerender } = render(<TestTypeStateComponent testType="e2e" />);
    
    // Initial state should be 0
    expect(screen.getByTestId('count')).toHaveTextContent('0');
    
    // Increment count for e2e
    fireEvent.click(screen.getByTestId('increment'));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    
    // Switch to integration test type
    rerender(<TestTypeStateComponent testType="integration" />);
    
    // Count should be 0 for integration
    expect(screen.getByTestId('count')).toHaveTextContent('0');
    
    // Increment count for integration
    fireEvent.click(screen.getByTestId('increment'));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    
    // Switch back to e2e test type
    rerender(<TestTypeStateComponent testType="e2e" />);
    
    // Count should still be 1 for e2e
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    
    // Switch to backend test type
    rerender(<TestTypeStateComponent testType="backend" />);
    
    // Count should be 0 for backend
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });
  
  it('should use initial state values correctly', () => {
    // Render with e2e test type and initial state of 10
    const { rerender } = render(
      <TestTypeStateComponent testType="e2e" />
    );
    
    // Initial state should be 0 (default)
    expect(screen.getByTestId('count')).toHaveTextContent('0');
    
    // Create a component with custom initial states
    const CustomInitialStateComponent = ({ testType }: { testType: TestType }) => {
      const [count, setCount] = useTestTypeState<number>(10, 20, testType);
      
      return (
        <div>
          <div data-testid="count">{count}</div>
          <button data-testid="increment" onClick={() => setCount(c => c + 1)}>Increment</button>
        </div>
      );
    };
    
    // Render with e2e test type
    rerender(<CustomInitialStateComponent testType="e2e" />);
    
    // Initial state should be 10 for e2e
    expect(screen.getByTestId('count')).toHaveTextContent('10');
    
    // Switch to integration test type
    rerender(<CustomInitialStateComponent testType="integration" />);
    
    // Initial state should be 20 for integration
    expect(screen.getByTestId('count')).toHaveTextContent('20');
  });
});

describe('useTestTypeStates', () => {
  it('should maintain separate states for search query across tabs', () => {
    const { rerender } = render(<TestTypeStatesComponent testType="e2e" />);
    
    // Initial search query should be empty
    expect(screen.getByTestId('search-query')).toHaveTextContent('');
    
    // Set search query for e2e
    fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'e2e search' } });
    expect(screen.getByTestId('search-query')).toHaveTextContent('e2e search');
    
    // Switch to integration tab
    rerender(<TestTypeStatesComponent testType="integration" />);
    
    // Search query should be empty for integration
    expect(screen.getByTestId('search-query')).toHaveTextContent('');
    
    // Set search query for integration
    fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'integration search' } });
    expect(screen.getByTestId('search-query')).toHaveTextContent('integration search');
    
    // Switch back to e2e tab
    rerender(<TestTypeStatesComponent testType="e2e" />);
    
    // Search query should still be set for e2e
    expect(screen.getByTestId('search-query')).toHaveTextContent('e2e search');
    
    // Switch to backend tab
    rerender(<TestTypeStatesComponent testType="backend" />);
    
    // Search query should be empty for backend
    expect(screen.getByTestId('search-query')).toHaveTextContent('');
  });
  
  it('should maintain separate states for selected tags across tabs', () => {
    const { rerender } = render(<TestTypeStatesComponent testType="e2e" />);
    
    // Initial selected tags count should be 0
    expect(screen.getByTestId('selected-tags-count')).toHaveTextContent('0');
    
    // Add a tag for e2e
    fireEvent.click(screen.getByTestId('add-tag'));
    expect(screen.getByTestId('selected-tags-count')).toHaveTextContent('1');
    
    // Switch to integration tab
    rerender(<TestTypeStatesComponent testType="integration" />);
    
    // Selected tags count should be 0 for integration
    expect(screen.getByTestId('selected-tags-count')).toHaveTextContent('0');
    
    // Add two tags for integration
    fireEvent.click(screen.getByTestId('add-tag'));
    fireEvent.click(screen.getByTestId('add-tag'));
    expect(screen.getByTestId('selected-tags-count')).toHaveTextContent('2');
    
    // Switch back to e2e tab
    rerender(<TestTypeStatesComponent testType="e2e" />);
    
    // Selected tags count should still be 1 for e2e
    expect(screen.getByTestId('selected-tags-count')).toHaveTextContent('1');
  });
  
  it('should maintain separate states for expanded suites across tabs', () => {
    const { rerender } = render(<TestTypeStatesComponent testType="e2e" />);
    
    // Initial expanded suites count should be 0
    expect(screen.getByTestId('expanded-suites-count')).toHaveTextContent('0');
    
    // Expand a suite for e2e
    fireEvent.click(screen.getByTestId('expand-suite'));
    expect(screen.getByTestId('expanded-suites-count')).toHaveTextContent('1');
    
    // Switch to integration tab
    rerender(<TestTypeStatesComponent testType="integration" />);
    
    // Expanded suites count should be 0 for integration
    expect(screen.getByTestId('expanded-suites-count')).toHaveTextContent('0');
    
    // Expand three suites for integration
    fireEvent.click(screen.getByTestId('expand-suite'));
    fireEvent.click(screen.getByTestId('expand-suite'));
    fireEvent.click(screen.getByTestId('expand-suite'));
    expect(screen.getByTestId('expanded-suites-count')).toHaveTextContent('3');
    
    // Switch to backend tab
    rerender(<TestTypeStatesComponent testType="backend" />);
    
    // Expanded suites count should be 0 for backend
    expect(screen.getByTestId('expanded-suites-count')).toHaveTextContent('0');
    
    // Switch back to e2e tab
    rerender(<TestTypeStatesComponent testType="e2e" />);
    
    // Expanded suites count should still be 1 for e2e
    expect(screen.getByTestId('expanded-suites-count')).toHaveTextContent('1');
  });
}); 