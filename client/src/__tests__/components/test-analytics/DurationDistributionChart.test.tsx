import React from 'react';
import { render, screen } from '@testing-library/react';
import { DurationDistributionChart } from '../../../components/test-analytics/DurationDistributionChart';
import '@testing-library/jest-dom';
import { TestDurationData } from 'test-analytics-api/generated/models';

// Mock react-chartjs-2 
jest.mock('react-chartjs-2', () => ({
  Bar: () => <div data-testid="mock-bar-chart">Mocked Bar Chart</div>
}));

// Mock ChartJS register to avoid canvas errors
jest.mock('chart.js', () => ({
  Chart: {
    register: jest.fn()
  },
  CategoryScale: jest.fn(),
  LinearScale: jest.fn(),
  BarElement: jest.fn(),
  Title: jest.fn(),
  Tooltip: jest.fn(),
  Legend: jest.fn()
}));

describe('DurationDistributionChart', () => {
  // Mock test durations data with proper types
  const mockTestDurations: TestDurationData[] = [
    { name: 'Very Fast Test', duration: 500, status: 'PASSED', tags: ['tag1'], title: 'Very Fast Test', file: 'test.spec.ts' },
    { name: 'Fast Test', duration: 1500, status: 'PASSED', tags: ['tag1'], title: 'Fast Test', file: 'test.spec.ts' },
    { name: 'Medium Test', duration: 2500, status: 'PASSED', tags: ['tag2'], title: 'Medium Test', file: 'test.spec.ts' },
    { name: 'Moderate Test', duration: 4000, status: 'PASSED', tags: ['tag2'], title: 'Moderate Test', file: 'test.spec.ts' },
    { name: 'Semi-Slow Test', duration: 6000, status: 'PASSED', tags: ['tag3'], title: 'Semi-Slow Test', file: 'test.spec.ts' },
    { name: 'Slow Test', duration: 8000, status: 'PASSED', tags: ['tag3'], title: 'Slow Test', file: 'test.spec.ts' },
    { name: 'Very Slow Test', duration: 15000, status: 'FAILED', tags: ['tag4'], title: 'Very Slow Test', file: 'test.spec.ts' },
  ];

  it('renders with default props', () => {
    render(<DurationDistributionChart />);
    expect(screen.getByText('Average Duration')).toBeInTheDocument();
    expect(screen.getByText('Median Duration')).toBeInTheDocument();
    expect(screen.getByText('Slowest Test')).toBeInTheDocument();
    expect(screen.getByText('Total Tests')).toBeInTheDocument();
    expect(screen.getByTestId('mock-bar-chart')).toBeInTheDocument();
  });

  it('displays correct stats with provided test durations', () => {
    render(<DurationDistributionChart testDurations={mockTestDurations} />);
    
    // Total number of tests
    const total = mockTestDurations.length;
    expect(screen.getByText(total.toString())).toBeInTheDocument();
    expect(screen.getByTestId('mock-bar-chart')).toBeInTheDocument();
  });

  it('works with e2e test type', () => {
    // We're just testing that the component renders without errors with e2e test type
    render(<DurationDistributionChart testDurations={mockTestDurations} testType="e2e" />);
    expect(screen.getByTestId('mock-bar-chart')).toBeInTheDocument();
  });
  
  it('works with integration test type', () => {
    // We're just testing that the component renders without errors with integration test type
    render(<DurationDistributionChart testDurations={mockTestDurations} testType="integration" />);
    expect(screen.getByTestId('mock-bar-chart')).toBeInTheDocument();
  });

  it('handles empty test durations gracefully', () => {
    render(<DurationDistributionChart testDurations={[]} />);
    
    // Should show zero for total tests
    expect(screen.getByText('0')).toBeInTheDocument(); // Total tests
    expect(screen.getByTestId('mock-bar-chart')).toBeInTheDocument();
  });
}); 