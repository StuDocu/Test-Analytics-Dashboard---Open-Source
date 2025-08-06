import React from 'react';
import { render, screen } from '@testing-library/react';
import { getMetricModalContent } from '../../../../components/test-analytics/summary-cards/MetricModalContent';
import '@testing-library/jest-dom';

describe('MetricModalContent', () => {
  const mockData = {
    totalTests: 100,
    passedTests: 98,
    failedTests: 1,
    skippedTests: 1,
    avgDuration: 5000,
    totalExecutionTime: 500000,
    successRate: 98,
    previousSuccessRate: 95,
    overallStability: 98,
    flakyTests: 2,
    lastRunTime: '2023-01-01T12:00:00Z'
  };

  describe('Execution Metrics', () => {
    it('renders execution metrics content correctly', () => {
      const { title, content } = getMetricModalContent({
        metric: 'execution',
        data: mockData
      });

      render(<>{content}</>);

      expect(title).toBe('Test Execution Analysis');
      expect(screen.getByText('98')).toBeInTheDocument(); // Passed Tests
      
      // Use getByRole to find elements by their heading text to be more specific
      const failedTestsSection = screen.getByRole('heading', { name: 'Failed Tests' }).closest('div');
      const skippedTestsSection = screen.getByRole('heading', { name: 'Skipped Tests' }).closest('div');
      
      expect(failedTestsSection).toHaveTextContent('1');
      expect(skippedTestsSection).toHaveTextContent('1');
    });
  });

  describe('Duration Metrics', () => {
    it('renders duration metrics content correctly', () => {
      const { title, content } = getMetricModalContent({
        metric: 'duration',
        data: mockData
      });

      render(<>{content}</>);

      expect(title).toBe('Test Duration Analysis');
      expect(screen.getByText('5000.0s')).toBeInTheDocument(); // Average Duration
      expect(screen.getByText('138h 53m')).toBeInTheDocument(); // Total Execution Time
    });
  });

  describe('Stability Metrics', () => {
    it('renders stability metrics content correctly', () => {
      const { title, content } = getMetricModalContent({
        metric: 'stability',
        data: mockData
      });

      render(<>{content}</>);

      expect(title).toBe('Test Stability Analysis');
      expect(screen.getByText('98%')).toBeInTheDocument(); // Overall Stability
      expect(screen.getByText('2')).toBeInTheDocument(); // Flaky Tests
    });
  });

  describe('Explanation Sections', () => {
    it('renders explanation sections with correct styling', () => {
      const { content } = getMetricModalContent({
        metric: 'execution',
        data: mockData
      });

      render(<>{content}</>);

      // Use a more specific query to find the section
      const explanationSection = screen.getByRole('heading', { 
        name: 'How are these metrics calculated?' 
      }).parentElement;

      expect(explanationSection).toHaveClass('bg-blue-50', 'p-4', 'rounded-lg');
    });
  });
}); 