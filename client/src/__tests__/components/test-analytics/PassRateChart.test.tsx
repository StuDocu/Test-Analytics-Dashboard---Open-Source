import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { PassRateChart } from '../../../components/test-analytics/PassRateChart';
import '@testing-library/jest-dom';
import type { TestSuite, TestData } from 'test-analytics-api/generated/models';
import * as TestTypeStateHooks from '../../../hooks/useTestTypeState';

// Factory functions to create test data with proper types
interface TestDataOptions {
  passRate?: number;
  duration?: number;
  skipped?: boolean;
  status?: 'passed' | 'failed' | 'skipped';
  flaky?: boolean;
  failedReportNumbers?: string[];
  tags?: string[];
}

interface TestSuiteOptions {
  tests?: any[];
  passRate?: number;
  duration?: number;
  stability?: number;
  tags?: string[];
  isFlaky?: boolean;
}

const createTestData = (name: string, options: TestDataOptions = {}): Partial<TestData> => ({
  name,
  passRate: options.passRate ?? 100,
  duration: options.duration ?? 1000,
  skipped: options.skipped ?? false,
  status: options.status ?? 'passed',
  flaky: options.flaky ?? false,
  failedReportNumbers: options.failedReportNumbers,
  tags: options.tags ?? []
});

const createTestSuite = (name: string, options: TestSuiteOptions = {}): Partial<TestSuite> & { isFlaky?: boolean } => ({
  name,
  tests: options.tests ?? [],
  passRate: options.passRate ?? 100,
  duration: options.duration ?? (options.tests?.reduce((sum, test) => sum + test.duration, 0) ?? 0),
  stability: options.stability ?? 100,
  tags: options.tags ?? [],
  isFlaky: options.isFlaky
});

describe('PassRateChart', () => {
  // Mock test suites data using factory functions
  const mockTestSuites = [
    // A stable test suite
    createTestSuite('Stable Suite', {
      tests: [
        createTestData('Stable Test 1', { tags: ['stable'] }),
        createTestData('Stable Test 2', { duration: 1500, tags: ['stable'] })
      ],
      duration: 2500,
      tags: ['stable']
    }),
    // A flaky test suite
    createTestSuite('Flaky Suite', {
      tests: [
        createTestData('Flaky Test', { 
          passRate: 50, 
          duration: 2000, 
          status: 'failed', 
          flaky: true, 
          tags: ['flaky'] 
        }),
        createTestData('Another Flaky Test', { 
          passRate: 75, 
          duration: 1800, 
          status: 'failed', 
          flaky: true, 
          tags: ['flaky'] 
        })
      ],
      passRate: 62.5,
      duration: 3800,
      stability: 0,
      tags: ['flaky']
    }),
    // A skipped test suite
    createTestSuite('Skipped Suite', {
      tests: [
        createTestData('Skipped Test', { 
          passRate: 0, 
          duration: 0, 
          skipped: true, 
          status: 'skipped', 
          tags: ['skipped'] 
        })
      ],
      passRate: 0,
      duration: 0,
      tags: ['skipped']
    })
  ] as any; // Using type assertion to avoid type mismatches

  const onSuiteClick = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the component with test suites', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // Check for the title
    expect(screen.getByText('Detailed Test Results')).toBeInTheDocument();
    
    // Check that all suites are displayed
    expect(screen.getByText('Stable Suite')).toBeInTheDocument();
    expect(screen.getByText('Flaky Suite')).toBeInTheDocument();
    expect(screen.getByText('Skipped Suite')).toBeInTheDocument();
  });

  // New test for verifying the TestResultsHeader component
  it('renders the TestResultsHeader component with correct props', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // Check that the TestResultsHeader title is rendered
    expect(screen.getByText('Detailed Test Results')).toBeInTheDocument();
    
    // Check that the test count is displayed correctly
    // The total number of tests is 4 (2 stable + 2 flaky + 1 skipped)
    expect(screen.getByText(/Showing 5 tests in 3 suites/)).toBeInTheDocument();
    
    // Check that the search input is rendered
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    expect(searchInput).toBeInTheDocument();
  });
  
  // New test for verifying separate state for each tab type
  it('maintains separate search state for each tab type', () => {
    // Mock the useTestTypeStates hook to verify it's called with the correct testType
    const mockUseTestTypeStates = jest.spyOn(TestTypeStateHooks, 'useTestTypeStates');
    
    // Render with e2e test type
    const { rerender } = render(
      <PassRateChart testSuites={mockTestSuites} testType="e2e" />
    );
    
    // Check that useTestTypeStates was called with 'e2e'
    expect(mockUseTestTypeStates).toHaveBeenCalledWith('e2e');
    
    // Clear the mock to check the next call
    mockUseTestTypeStates.mockClear();
    
    // Rerender with integration test type
    rerender(<PassRateChart testSuites={mockTestSuites} testType="integration" />);
    
    // Check that useTestTypeStates was called with 'integration'
    expect(mockUseTestTypeStates).toHaveBeenCalledWith('integration');
    
    // Clean up
    mockUseTestTypeStates.mockRestore();
  });

  it('shows flaky indicators for flaky test suites', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // Expand the flaky suite to see its tests
    fireEvent.click(screen.getByText('Flaky Suite'));
    
    // Check for flaky indicators
    const flakyIndicators = screen.getAllByText('Flaky');
    // Should have at least one indicator for the suite itself
    expect(flakyIndicators.length).toBeGreaterThan(0);
    
    // Check that we show the partial pass rates
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('allows filtering by tags', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // Should show all tag options - use getAllByText since there are multiple elements with the same text
    const stableTags = screen.getAllByText('stable');
    const flakyTags = screen.getAllByText('flaky');
    const skippedTags = screen.getAllByText('skipped');
    
    // Verify we have at least one of each tag
    expect(stableTags.length).toBeGreaterThan(0);
    expect(flakyTags.length).toBeGreaterThan(0);
    expect(skippedTags.length).toBeGreaterThan(0);
    
    // Find the tag button in the filter section (first one is typically the filter button)
    const flakyFilterButton = flakyTags[0];
    fireEvent.click(flakyFilterButton);
    
    // Should still show the flaky suite
    expect(screen.getByText('Flaky Suite')).toBeInTheDocument();
  });

  it('allows sorting by stability', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // Find and click the stability sort button
    const stabilityButton = screen.getByText('Stability');
    fireEvent.click(stabilityButton);
    
    // Since default sort is desc, the most stable suites should be first
    // and the least stable (flaky) suites should be last
    
    // Click again to reverse the sort order
    fireEvent.click(stabilityButton);
    
    // Now the least stable (flaky) suites should be first
  });

  it('expands and collapses test suites', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // Initially, the tests should not be visible
    expect(screen.queryByText('Flaky Test')).not.toBeInTheDocument();
    
    // Click to expand the flaky suite
    fireEvent.click(screen.getByText('Flaky Suite'));
    
    // Now the tests should be visible
    expect(screen.getByText('Flaky Test')).toBeInTheDocument();
    expect(screen.getByText('Another Flaky Test')).toBeInTheDocument();
    
    // Click again to collapse
    fireEvent.click(screen.getByText('Flaky Suite'));
    
    // The tests should no longer be visible
    expect(screen.queryByText('Flaky Test')).not.toBeInTheDocument();
  });

  it('correctly shows flaky status for individual tests based on flaky property', () => {
    // Create a special test suite with mixed tests to verify the individual flaky test handling
    const mixedFlakySuite = createTestSuite('Mixed Flaky Suite', {
      tests: [
        createTestData('Actually Flaky Test', {
          passRate: 75,
          duration: 1000,
          flaky: true,
          status: 'failed',
          tags: ['test']
        }),
        createTestData('Stable Test With 100% Pass Rate', {
          duration: 500,
          tags: ['test']
        }),
        createTestData('Failed Test With 0% Pass Rate', {
          passRate: 0,
          duration: 800,
          status: 'failed',
          tags: ['test']
        })
      ],
      passRate: 58.33,
      duration: 2300,
      stability: 66.67,
      isFlaky: true,
      tags: ['test']
    });

    render(<PassRateChart testSuites={[mixedFlakySuite as any]} onSuiteClick={onSuiteClick} />);
    
    // Expand the suite to see its tests
    fireEvent.click(screen.getByText('Mixed Flaky Suite'));
    
    // The suite should be marked as flaky
    const suiteStatusElements = screen.getAllByText('Flaky');
    expect(suiteStatusElements.length).toBeGreaterThan(0);
    
    // After expanding, we should see one test marked as "Flaky" and two not marked as flaky
    const expandedTestElements = screen.getAllByText('Flaky');
    
    // Expect at least one more "Flaky" indicator for the individual flaky test
    // (At least 2 total: one for the suite and one for the flaky test)
    expect(expandedTestElements.length).toBeGreaterThan(1);
    
    // We should see two tests marked as "Stable"
    const stableTestElements = screen.getAllByText('Stable');
    expect(stableTestElements.length).toBe(2);
    
    // Verify individual test content
    expect(screen.getByText('Actually Flaky Test')).toBeInTheDocument();
    expect(screen.getByText('Stable Test With 100% Pass Rate')).toBeInTheDocument();
    expect(screen.getByText('Failed Test With 0% Pass Rate')).toBeInTheDocument();
  });

  it('correctly identifies flaky suites based on individual test flakiness', () => {
    // Create test suites with different characteristics
    const stableSuite = createTestSuite('All Stable Suite', {
      tests: [
        createTestData('Test 1', { duration: 100 }),
        createTestData('Test 2', { duration: 200 })
      ],
      duration: 300
    });
    
    const flakySuite = createTestSuite('One Flaky Test Suite', {
      tests: [
        createTestData('Flaky Test', { 
          passRate: 50, 
          duration: 100, 
          status: 'failed', 
          flaky: true 
        }),
        createTestData('Stable Test', { duration: 200 })
      ],
      passRate: 75,
      duration: 300,
      stability: 50
    });
    
    const skippedSuite = createTestSuite('All Skipped Suite', {
      tests: [
        createTestData('Test 1', { 
          passRate: 0, 
          duration: 0, 
          skipped: true, 
          status: 'skipped' 
        }),
        createTestData('Test 2', { 
          passRate: 0, 
          duration: 0, 
          skipped: true, 
          status: 'skipped' 
        })
      ],
      passRate: 0,
      duration: 0
    });
    
    render(<PassRateChart testSuites={[stableSuite as any, flakySuite as any, skippedSuite as any]} />);
    
    // Expand all suites so we can check individual tests
    fireEvent.click(screen.getByText('All Stable Suite'));
    fireEvent.click(screen.getByText('One Flaky Test Suite'));
    fireEvent.click(screen.getByText('All Skipped Suite'));
    
    // Check stable suite - should show Stable indicator
    const stableElements = screen.getAllByText('Stable');
    expect(stableElements.length).toBeGreaterThan(0);
    
    // Find the flaky test suite row - it should have a Flaky indicator
    const flakyElements = screen.getAllByText('Flaky');
    expect(flakyElements.length).toBeGreaterThan(0);
    
    // Find individual tests from flaky suite
    const flakyTest = screen.getByText('Flaky Test');
    expect(flakyTest).toBeInTheDocument();
    
    // This test is in a flaky suite but itself is stable
    const stableTest = screen.getByText('Stable Test');
    expect(stableTest).toBeInTheDocument();
    
    // Find a parent row that contains "One Flaky Test Suite" and check for "Flaky" text
    const flakyRow = screen.getByText('One Flaky Test Suite').closest('tr');
    expect(flakyRow).toContainHTML('Flaky');
    
    // All Skipped suite should show Skipped indicator, not Flaky
    const skippedSuiteRow = screen.getByText('All Skipped Suite').closest('tr');
    expect(skippedSuiteRow).toContainHTML('Skipped');
    expect(skippedSuiteRow).not.toContainHTML('Flaky');
  });

  // Tests for search functionality
  it('renders a search input element', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // Check that the search input is rendered
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    expect(searchInput).toBeInTheDocument();
    
    // Check that the search icon is present
    const searchIcon = document.querySelector('svg.lucide-search');
    expect(searchIcon).toBeInTheDocument();
  });

  it('filters test suites based on search query', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // All suites should be visible initially
    expect(screen.getByText('Stable Suite')).toBeInTheDocument();
    expect(screen.getByText('Flaky Suite')).toBeInTheDocument();
    expect(screen.getByText('Skipped Suite')).toBeInTheDocument();
    
    // Enter a search query that should match only the "Flaky Suite"
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    fireEvent.change(searchInput, { target: { value: 'Flaky' } });
    
    // Only the Flaky Suite should remain visible
    expect(screen.getByText('Flaky Suite')).toBeInTheDocument();
    expect(screen.queryByText('Stable Suite')).not.toBeInTheDocument();
    expect(screen.queryByText('Skipped Suite')).not.toBeInTheDocument();
  });

  it('filters and highlights tests based on search query', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // Search for a specific test name
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    fireEvent.change(searchInput, { target: { value: 'Flaky Test' } });
    
    // The suite containing the matching test should be visible and expanded
    expect(screen.getByText('Flaky Suite')).toBeInTheDocument();
    
    // The matching tests should be visible (auto-expanded)
    const matchingTests = screen.getAllByText(/Flaky Test/);
    expect(matchingTests.length).toBeGreaterThan(0);
    
    // Check that there are highlighted elements (with mark tags)
    const highlightedElements = document.querySelectorAll('mark.bg-yellow-200');
    expect(highlightedElements.length).toBeGreaterThan(0);
  });

  it('displays the correct count of filtered tests and suites', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // Initially it should show all tests and suites
    expect(screen.getByText(/Showing \d+ tests in 3 suites/)).toBeInTheDocument();
    
    // Search for tests containing "Stable"
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    fireEvent.change(searchInput, { target: { value: 'Stable' } });
    
    // It should now show only tests and suites matching "Stable"
    expect(screen.getByText(/Showing \d+ tests in 1 suite/)).toBeInTheDocument();
  });

  it('clears the search when the clear button is clicked', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // Enter a search query
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    fireEvent.change(searchInput, { target: { value: 'Flaky' } });
    
    // Only the Flaky Suite should be visible
    expect(screen.getByText('Flaky Suite')).toBeInTheDocument();
    expect(screen.queryByText('Stable Suite')).not.toBeInTheDocument();
    
    // Click the clear button
    const clearButton = screen.getByLabelText('Clear search');
    fireEvent.click(clearButton);
    
    // Search should be cleared and all suites should be visible again
    expect(searchInput).toHaveValue('');
    expect(screen.getByText('Stable Suite')).toBeInTheDocument();
    expect(screen.getByText('Flaky Suite')).toBeInTheDocument();
    expect(screen.getByText('Skipped Suite')).toBeInTheDocument();
  });

  it('combines search filtering with tag filtering', () => {
    render(<PassRateChart testSuites={mockTestSuites} onSuiteClick={onSuiteClick} />);
    
    // First filter by the 'stable' tag
    const tagFilters = screen.getAllByText('stable');
    fireEvent.click(tagFilters[0]); // First one is the filter button
    
    // Now only the stable suite should be visible
    expect(screen.getByText('Stable Suite')).toBeInTheDocument();
    expect(screen.queryByText('Flaky Suite')).not.toBeInTheDocument();
    
    // Now also add a search that matches nothing in the stable suite
    const searchInput = screen.getByPlaceholderText('Search for test title...');
    fireEvent.change(searchInput, { target: { value: 'Flaky' } });
    
    // No suites should match both filters
    expect(screen.queryByText('Stable Suite')).not.toBeInTheDocument();
    expect(screen.queryByText('Flaky Suite')).not.toBeInTheDocument();
    
    // Clear the search but keep the tag filter
    const clearButton = screen.getByLabelText('Clear search');
    fireEvent.click(clearButton);
    
    // Only the stable suite should be visible again
    expect(screen.getByText('Stable Suite')).toBeInTheDocument();
    expect(screen.queryByText('Flaky Suite')).not.toBeInTheDocument();
  });

  it('displays failed report numbers for flaky tests', () => {
    // Create a special test suite with a flaky test that has failed report numbers
    const flakyReportsSuite = createTestSuite('Flaky Reports Suite', {
      tests: [
        createTestData('Flaky Test With Reports', {
          passRate: 50,
          duration: 5000,
          flaky: true,
          failedReportNumbers: ['1234', '5678', '9012']
        })
      ],
      passRate: 50,
      duration: 5000,
      stability: 0,
      isFlaky: true
    });
    
    render(<PassRateChart testSuites={[flakyReportsSuite as any]} />);
    
    // Expand the suite to view the test details
    fireEvent.click(screen.getByText('Flaky Reports Suite'));
    
    // Verify failed report numbers are displayed
    expect(screen.getByText('Failed in reports:')).toBeInTheDocument();
    expect(screen.getByText('#1234')).toBeInTheDocument();
    expect(screen.getByText('#5678')).toBeInTheDocument();
    expect(screen.getByText('#9012')).toBeInTheDocument();
  });

  it('displays links to failed reports for flaky E2E tests', () => {
    // Create a special test suite with a flaky test that has failed report numbers
    const flakyReportsSuite = createTestSuite('Flaky Reports Suite', {
      tests: [
        createTestData('Flaky Test With Reports', {
          passRate: 50,
          duration: 5000,
          flaky: true,
          failedReportNumbers: ['1234', '5678', '9012']
        })
      ],
      passRate: 50,
      duration: 5000,
      stability: 0,
      isFlaky: true
    });
    
    render(<PassRateChart testSuites={[flakyReportsSuite as any]} testType="e2e" />);
    
    // Expand the suite to see its tests
    fireEvent.click(screen.getByText('Flaky Reports Suite'));
    
    // Check that the report numbers are displayed
    expect(screen.getByText('#1234')).toBeInTheDocument();
    expect(screen.getByText('#5678')).toBeInTheDocument();
    expect(screen.getByText('#9012')).toBeInTheDocument();
    
    // Check that the links have the correct URLs for E2E tests
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(3);
    
    expect(links[0]).toHaveAttribute('href', 'https://playwright-reports.intranet.studocu.com/studocu/master/1234/index.html');
    expect(links[1]).toHaveAttribute('href', 'https://playwright-reports.intranet.studocu.com/studocu/master/5678/index.html');
    expect(links[2]).toHaveAttribute('href', 'https://playwright-reports.intranet.studocu.com/studocu/master/9012/index.html');
    
    // Check that the links open in a new tab
    links.forEach(link => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  it('displays links to failed reports for flaky integration tests', () => {
    // Create a special test suite with a flaky integration test that has failed report numbers
    const flakyIntegrationSuite = createTestSuite('Flaky Integration Reports Suite', {
      tests: [
        createTestData('Flaky Integration Test With Reports', {
          passRate: 50, // Integration tests now use percentage format for consistency
          duration: 5000,
          flaky: true,
          failedReportNumbers: ['2345', '3456', '4567']
        })
      ],
      passRate: 50,
      duration: 5000,
      stability: 0,
      isFlaky: true
    });
    
    render(<PassRateChart testSuites={[flakyIntegrationSuite as any]} testType="integration" />);
    
    // Expand the suite to see its tests
    fireEvent.click(screen.getByText('Flaky Integration Reports Suite'));
    
    // Check that the report numbers are displayed
    expect(screen.getByText('#2345')).toBeInTheDocument();
    expect(screen.getByText('#3456')).toBeInTheDocument();
    expect(screen.getByText('#4567')).toBeInTheDocument();
    
    // Check that the links have the correct URLs for integration tests
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(3);
    
    expect(links[0]).toHaveAttribute('href', 'https://playwright-reports.intranet.studocu.com/studocu-frontend-integration/main/2345/index.html');
    expect(links[1]).toHaveAttribute('href', 'https://playwright-reports.intranet.studocu.com/studocu-frontend-integration/main/3456/index.html');
    expect(links[2]).toHaveAttribute('href', 'https://playwright-reports.intranet.studocu.com/studocu-frontend-integration/main/4567/index.html');
    
    // Check that the links open in a new tab
    links.forEach(link => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });
}); 