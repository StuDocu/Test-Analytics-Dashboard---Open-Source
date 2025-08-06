import React from 'react';
import { render, screen, within, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { SlowestTestsTable, TestDurationDataItem } from '../../../components/test-analytics/SlowestTestsTable';

describe('SlowestTestsTable', () => {
  const mockTestDurations: TestDurationDataItem[] = [
    {
      name: 'Fast Test',
      duration: 500,
      status: 'PASSED',
      tags: ['unit', 'fast']
    },
    {
      name: 'Slow Test',
      duration: 3000,
      status: 'PASSED',
    },
    {
      name: 'Very Slow Test',
      duration: 5000,
      status: 'FAILED',
      tags: ['e2e', 'slow']
    },
    {
      name: 'Medium Test',
      duration: 1500,
      status: 'FLAKY',
    },
    {
      name: 'Skipped Test',
      duration: 0,
      status: 'SKIPPED',
    },
    {
      name: 'Another Slow Test',
      duration: 4000,
      status: 'PASSED',
    },
    {
      name: 'Test 7',
      duration: 3800,
      status: 'PASSED',
    },
    {
      name: 'Test 8',
      duration: 3600,
      status: 'PASSED',
    },
    {
      name: 'Test 9',
      duration: 3400,
      status: 'PASSED',
    },
    {
      name: 'Test 10',
      duration: 3200,
      status: 'PASSED',
    },
    {
      name: 'Test 11',
      duration: 3000,
      status: 'PASSED',
    }
  ];

  it('renders the component with test data', () => {
    render(<SlowestTestsTable testDurations={mockTestDurations} />);
    
    // Check that the title is displayed
    expect(screen.getByText('Slowest Tests')).toBeInTheDocument();
    
    // Check that column headers are displayed
    expect(screen.getByText('Test Name')).toBeInTheDocument();
    expect(screen.getByText('Duration')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Layer / Owner Teams')).toBeInTheDocument();
  });

  it('sorts tests by duration and limits to 10 by default', () => {
    render(<SlowestTestsTable testDurations={mockTestDurations} />);
    
    // The tests should be sorted by duration (descending)
    const testElements = screen.getAllByRole('row').slice(1); // Skip header row
    
    // Should only show 10 tests by default
    expect(testElements.length).toBe(10);
    
    // The first test should be the slowest
    expect(testElements[0]).toHaveTextContent('Very Slow Test');
    
    // The tests should be in order of decreasing duration
    expect(testElements[1]).toHaveTextContent('Another Slow Test');
    expect(testElements[2]).toHaveTextContent('Test 7');
    
    // The last test shown should be Test 10
    expect(testElements[9]).toHaveTextContent('Fast Test');
  });

  it('respects the limit prop', () => {
    render(<SlowestTestsTable testDurations={mockTestDurations} limit={3} />);
    
    // Should only show 3 tests
    const testElements = screen.getAllByRole('row').slice(1); // Skip header row
    expect(testElements.length).toBe(3);
    
    // Only the 3 slowest tests should be shown
    expect(testElements[0]).toHaveTextContent('Very Slow Test');
    expect(testElements[1]).toHaveTextContent('Another Slow Test');
    expect(testElements[2]).toHaveTextContent('Test 7');
  });

  it('displays appropriate status indicators', () => {
    render(<SlowestTestsTable testDurations={mockTestDurations} />);
    
    // Check for the different status labels
    const passedIndicators = screen.getAllByText('Passed');
    const failedIndicators = screen.getAllByText('Failed');
    const flakyIndicators = screen.getAllByText('Flaky');
    
    // Based on our mock data we should have multiple passed, one failed, and one flaky
    expect(passedIndicators.length).toBeGreaterThan(0);
    expect(failedIndicators.length).toBe(1);
    expect(flakyIndicators.length).toBe(1);
  });

  it('displays a custom title if provided', () => {
    render(<SlowestTestsTable testDurations={mockTestDurations} title="Top 5 Slowest Tests" />);
    
    expect(screen.getByText('Top 5 Slowest Tests')).toBeInTheDocument();
  });

  it('displays a message when no test data is available', () => {
    render(<SlowestTestsTable testDurations={[]} />);
    
    expect(screen.getByText('No test data available')).toBeInTheDocument();
  });

  it('formats durations properly for different time ranges', () => {
    const testData: TestDurationDataItem[] = [
      {
        name: 'Milliseconds Test',
        duration: 750,
        status: 'PASSED',
      },
      {
        name: 'Seconds Test',
        duration: 5000,
        status: 'PASSED',
      },
      {
        name: 'Minutes Test',
        duration: 125000, // 2m 5s
        status: 'PASSED',
      }
    ];
    
    render(<SlowestTestsTable testDurations={testData} />);
    
    // Check for properly formatted durations
    expect(screen.getByText('750ms')).toBeInTheDocument();
    expect(screen.getByText('5.0s')).toBeInTheDocument();
    expect(screen.getByText('2m 5s')).toBeInTheDocument();
  });

  it('displays test tags when available', () => {
    render(<SlowestTestsTable testDurations={mockTestDurations} />);
    
    // Check that tags are displayed
    expect(screen.getByText('unit')).toBeInTheDocument();
    expect(screen.getByText('fast')).toBeInTheDocument();
    expect(screen.getByText('e2e')).toBeInTheDocument();
    expect(screen.getByText('slow')).toBeInTheDocument();
  });
  
  it('handles empty tags gracefully', () => {
    const testWithNoTags: TestDurationDataItem = {
      name: 'No Tags Test',
      duration: 2500,
      status: 'PASSED',
      // No tags provided
    };
    
    render(<SlowestTestsTable testDurations={[testWithNoTags]} />);
    
    // Verify the test is rendered without errors
    expect(screen.getByText('No Tags Test')).toBeInTheDocument();
    expect(screen.getByText('2.5s')).toBeInTheDocument();
  });
  
  it('applies custom classNames when provided', () => {
    const customClass = 'custom-test-class';
    render(<SlowestTestsTable testDurations={mockTestDurations} className={customClass} />);
    
    // Check that the custom class is applied to the container
    const container = screen.getByText('Slowest Tests').closest('div')?.parentElement;
    expect(container).toHaveClass(customClass);
  });

  it('should handle zero duration gracefully', () => {
    const zeroDurationTest: TestDurationDataItem = {
      name: 'Zero Duration Test',
      duration: 0,
      status: 'SKIPPED',
    };
    
    render(<SlowestTestsTable testDurations={[zeroDurationTest]} />);
    
    // Should show "0ms" for zero duration
    expect(screen.getByText('0ms')).toBeInTheDocument();
  });

  it('should handle extremely long test names by truncating them', () => {
    const longNameTest: TestDurationDataItem = {
      name: 'This is an extremely long test name that should be truncated in the UI to prevent overflow and maintain a clean layout while still being fully visible via tooltip',
      duration: 1200,
      status: 'PASSED',
    };
    
    render(<SlowestTestsTable testDurations={[longNameTest]} />);
    
    // The test name cell should have the full name as a title attribute for tooltip display
    const nameCell = screen.getByText(/This is an extremely long/);
    expect(nameCell).toHaveAttribute('title', longNameTest.name);
    
    // Visual truncation is CSS-based, so we verify the class is applied
    // The truncate class is on the div inside the TableCell, not on the TableCell itself
    expect(nameCell).toHaveClass('truncate');
  });

  it('should handle high-precision duration values', () => {
    const preciseTests: TestDurationDataItem[] = [
      {
        name: 'Small Decimal Test',
        duration: 1234.56,
        status: 'PASSED',
      },
      {
        name: 'Large Decimal Test',
        duration: 59999.99,
        status: 'PASSED',
      }
    ];
    
    render(<SlowestTestsTable testDurations={preciseTests} />);
    
    // Should correctly format the decimal durations
    expect(screen.getByText('1.2s')).toBeInTheDocument(); // Rounded to 1 decimal place for seconds
    expect(screen.getByText('60.0s')).toBeInTheDocument(); // Displays as seconds rather than converting to minutes
  });

  it('should display all status types with appropriate styling', () => {
    const allStatusTests: TestDurationDataItem[] = [
      {
        name: 'Passed Test',
        duration: 1000,
        status: 'PASSED',
      },
      {
        name: 'Failed Test',
        duration: 2000,
        status: 'FAILED',
      },
      {
        name: 'Skipped Test',
        duration: 0,
        status: 'SKIPPED',
      },
      {
        name: 'Flaky Test',
        duration: 3000,
        status: 'FLAKY',
      }
    ];
    
    render(<SlowestTestsTable testDurations={allStatusTests} />);
    
    // Check that all status indicators have the right styling classes
    const passedStatus = screen.getByText('Passed');
    expect(passedStatus).toHaveClass('bg-green-100');
    expect(passedStatus).toHaveClass('text-green-800');
    
    const failedStatus = screen.getByText('Failed');
    expect(failedStatus).toHaveClass('bg-red-100');
    expect(failedStatus).toHaveClass('text-red-800');
    
    const skippedStatus = screen.getByText('Skipped');
    expect(skippedStatus).toHaveClass('bg-yellow-100');
    expect(skippedStatus).toHaveClass('text-yellow-800');
    
    const flakyStatus = screen.getByText('Flaky');
    expect(flakyStatus).toHaveClass('bg-purple-100');
    expect(flakyStatus).toHaveClass('text-purple-800');
  });

  it('should render test tags with correct styling', () => {
    const testWithTags: TestDurationDataItem = {
      name: 'Tagged Test',
      duration: 1500,
      status: 'PASSED',
      tags: ['integration', 'api']
    };
    
    render(<SlowestTestsTable testDurations={[testWithTags]} />);
    
    // Check that tags are rendered with correct styling
    const integrationTag = screen.getByText('integration');
    expect(integrationTag).toHaveClass('bg-blue-100');
    expect(integrationTag).toHaveClass('text-blue-800');
    expect(integrationTag).toHaveAttribute('title', 'Owned by integration');
    
    const apiTag = screen.getByText('api');
    expect(apiTag).toHaveClass('bg-blue-100');
    expect(apiTag).toHaveClass('text-blue-800');
    expect(apiTag).toHaveAttribute('title', 'Owned by api');
  });

  it('should handle very large duration values', () => {
    const largeDurationTest: TestDurationDataItem = {
      name: 'Multi-Minute Test',
      duration: 185000, // 3m 5s
      status: 'PASSED',
    };
    
    render(<SlowestTestsTable testDurations={[largeDurationTest]} />);
    
    // For very large durations, the formatter should convert to minutes and seconds
    expect(screen.getByText('3m 5s')).toBeInTheDocument();
  });

  it('should properly sort by duration in descending order', () => {
    const unsortedTests: TestDurationDataItem[] = [
      {
        name: 'Medium Test',
        duration: 2000,
        status: 'PASSED',
      },
      {
        name: 'Fastest Test',
        duration: 100,
        status: 'PASSED',
      },
      {
        name: 'Slow Test',
        duration: 4000,
        status: 'PASSED',
      },
      {
        name: 'Slowest Test',
        duration: 10000,
        status: 'PASSED',
      }
    ];
    
    render(<SlowestTestsTable testDurations={unsortedTests} />);
    
    // The tests should be sorted by duration (descending)
    const testRows = screen.getAllByRole('row').slice(1); // Skip header row
    
    // Check order: slowest to fastest
    expect(within(testRows[0]).getByText('Slowest Test')).toBeInTheDocument();
    expect(within(testRows[1]).getByText('Slow Test')).toBeInTheDocument();
    expect(within(testRows[2]).getByText('Medium Test')).toBeInTheDocument();
    expect(within(testRows[3]).getByText('Fastest Test')).toBeInTheDocument();
  });

  it('should handle tests with same duration correctly', () => {
    const sameDurationTests: TestDurationDataItem[] = [
      {
        name: 'Test A',
        duration: 3000,
        status: 'PASSED',
      },
      {
        name: 'Test B',
        duration: 3000,
        status: 'FAILED',
      }
    ];
    
    render(<SlowestTestsTable testDurations={sameDurationTests} />);
    
    // Both tests should show the same duration value
    const durationElements = screen.getAllByText('3.0s');
    expect(durationElements.length).toBe(2);
    
    // Each test should still have its own status
    expect(screen.getByText('Passed')).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });

  it('renders test durations with appropriate text color', () => {
    render(<SlowestTestsTable testDurations={mockTestDurations.slice(0, 3)} />);
    
    // All durations should have the red-500 color class
    const durationCells = screen.getAllByText(/0\.5s|3\.0s|5\.0s/);
    durationCells.forEach(cell => {
      const parentCell = cell.closest('td');
      expect(parentCell).toHaveClass('text-red-500');
    });
  });
}); 