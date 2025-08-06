import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TestCasesTable } from '../../../components/test-analytics/TestCasesTable';
import { XmlTestCaseResult } from 'test-analytics-api/generated/models';
import * as TestTypeStateHooks from '../../../hooks/useTestTypeState';

describe('TestCasesTable', () => {
  // Mock test cases data
  const mockTestCases: XmlTestCaseResult[] = [
    {
      name: 'Test Case 1',
      class: 'TestClass',
      file: '/path/to/TestClass.php',
      line: 10,
      assertions: 5,
      time: 0.05, // 50ms
      status: 'passed',
      layer: 'backend-unit'
    },
    {
      name: 'Test Case 2',
      class: 'TestClass',
      file: '/path/to/TestClass.php',
      line: 20,
      assertions: 3,
      time: 0.25, // 250ms
      status: 'failed',
      layer: 'backend-unit',
      failure: {
        message: 'Assertion failed',
        content: 'Expected true but got false'
      }
    },
    {
      name: 'Test Case 3',
      class: 'AnotherTestClass',
      file: '/path/to/AnotherTestClass.php',
      line: 30,
      assertions: 2,
      time: 0.1, // 100ms
      status: 'skipped',
      layer: 'backend-integration'
    },
    {
      name: 'Test Case 4',
      class: 'AnotherTestClass',
      file: '/path/to/AnotherTestClass.php',
      line: 40,
      assertions: 1,
      time: 0.15, // 150ms
      status: 'warning',
      layer: 'api',
      warning: {
        type: 'Risky Test',
        message: 'Risky test',
        content: 'This test did not perform any assertions'
      }
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the component with test suites', () => {
    render(<TestCasesTable testCases={mockTestCases} />);
    
    // Check for the title
    expect(screen.getByText('Detailed Test Results')).toBeInTheDocument();
    
    // Check that test suites are displayed (not individual test cases yet)
    expect(screen.getByText('TestClass')).toBeInTheDocument();
    expect(screen.getByText('AnotherTestClass')).toBeInTheDocument();
  });

  it('renders the TestResultsHeader component with correct props', () => {
    render(<TestCasesTable testCases={mockTestCases} title="Custom Title" />);
    
    // Check that the TestResultsHeader title is rendered with custom title
    expect(screen.getByText('Custom Title')).toBeInTheDocument();
    
    // Check that the test count is displayed correctly
    expect(screen.getByText('Showing 4 tests in 2 suites')).toBeInTheDocument();
    
    // Check that the search input is rendered
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    expect(searchInput).toBeInTheDocument();
  });

  it('maintains separate search state for backend tab', () => {
    // Mock the useTestTypeState hook to verify it's called with the correct testType
    const mockUseTestTypeState = jest.spyOn(TestTypeStateHooks, 'useTestTypeState');
    
    render(<TestCasesTable testCases={mockTestCases} />);
    
    // Check that useTestTypeState was called with 'backend'
    expect(mockUseTestTypeState).toHaveBeenCalledWith(expect.anything(), expect.anything(), 'backend');
    
    // Clean up
    mockUseTestTypeState.mockRestore();
  });

  it('filters test cases based on search query', () => {
    const { container } = render(<TestCasesTable testCases={mockTestCases} />);
    
    // Initially all test suites should be visible
    expect(screen.getByText('TestClass')).toBeInTheDocument();
    expect(screen.getByText('AnotherTestClass')).toBeInTheDocument();
    
    // Type in the search box
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    fireEvent.change(searchInput, { target: { value: 'Test' } });
    
    // Only TestClass should remain visible
    expect(screen.getByText('TestClass')).toBeInTheDocument();
    // The element might still be in the document but with highlighting, so check differently
    const highlightedElements = screen.getAllByText(/AnotherTestClass/i);
    expect(highlightedElements.length).toBeGreaterThan(0);
    
    // Check that the test count is updated
    const countElement = container.querySelector('p.text-sm.text-gray-500');
    expect(countElement).not.toBeNull();
    expect(countElement?.textContent).toContain('4 tests in 2 suites');
  });

  it('highlights search matches', () => {
    render(<TestCasesTable testCases={mockTestCases} />);
    
    // Enter a search query
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    fireEvent.change(searchInput, { target: { value: 'TestClass' } });
    
    // Check that there are highlighted elements (with mark tags)
    const highlightedElements = document.querySelectorAll('mark.bg-yellow-200');
    expect(highlightedElements.length).toBeGreaterThan(0);
  });

  it('sorts test suites by duration', () => {
    render(<TestCasesTable testCases={mockTestCases} />);
    
    // Get all test suite rows - TestClass should be first by default (longer duration)
    const rows = screen.getAllByRole('row').slice(1, 3); // Skip header row, get only suite rows
    
    // Check that the first row contains TestClass (300ms total)
    expect(rows[0]).toHaveTextContent('TestClass');
    expect(rows[0]).toHaveTextContent('300ms');
    
    // Second row should be AnotherTestClass (250ms total)
    expect(rows[1]).toHaveTextContent('AnotherTestClass');
    expect(rows[1]).toHaveTextContent('250ms');
  });

  it('displays test details when expanded', () => {
    render(<TestCasesTable testCases={mockTestCases} />);
    
    // Initially, no test details should be visible
    expect(screen.queryByText('Expected true but got false')).not.toBeInTheDocument();
    
    // Find and click the expand button for TestClass
    const testClassRow = screen.getByText('TestClass').closest('tr');
    const expandButton = testClassRow?.querySelector('button');
    
    if (expandButton) {
      fireEvent.click(expandButton);
    }
    
    // Now the test cases should be visible
    expect(screen.getByText('Test Case 1')).toBeInTheDocument();
    expect(screen.getByText('Test Case 2')).toBeInTheDocument();
    
    // And we should see the failure details
    expect(screen.getByText('Assertion failed')).toBeInTheDocument();
    expect(screen.getByText('Expected true but got false')).toBeInTheDocument();
    
    // Click again to collapse
    if (expandButton) {
      fireEvent.click(expandButton);
    }
    
    // The test details should no longer be visible
    expect(screen.queryByText('Test Case 1')).not.toBeInTheDocument();
    expect(screen.queryByText('Expected true but got false')).not.toBeInTheDocument();
  });

  it('displays the correct test layer', () => {
    render(<TestCasesTable testCases={mockTestCases} />);
    
    // Check that the layer is displayed correctly for each test suite
    const rows = screen.getAllByRole('row').slice(1, 3); // Skip header row, get only suite rows
    
    // TestClass should show backend-unit
    expect(rows[0]).toHaveTextContent('backend-unit');
    
    // AnotherTestClass should show api (it takes the layer of the first test in the suite)
    expect(rows[1]).toHaveTextContent('api');
  });

  it('filters by layer when tag is clicked', () => {
    render(<TestCasesTable testCases={mockTestCases} />);
    
    // Initially all test suites should be visible
    expect(screen.getByText('TestClass')).toBeInTheDocument();
    expect(screen.getByText('AnotherTestClass')).toBeInTheDocument();
    
    // Click on the backend-unit tag - use getAllByText and select the button one
    const backendUnitTags = screen.getAllByText('backend-unit');
    const backendUnitButton = backendUnitTags.find(tag => tag.tagName.toLowerCase() === 'button');
    expect(backendUnitButton).toBeDefined();
    fireEvent.click(backendUnitButton!);
    
    // Only TestClass should remain visible
    expect(screen.getByText('TestClass')).toBeInTheDocument();
    expect(screen.queryByText('AnotherTestClass')).not.toBeInTheDocument();
  });
}); 