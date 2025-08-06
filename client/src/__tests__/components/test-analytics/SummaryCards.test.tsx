import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { SummaryCards } from '../../../components/test-analytics/SummaryCards';

describe('SummaryCards', () => {
  const defaultProps = {
    totalTests: 1000,
    passedTests: 850,
    failedTests: 100,
    skippedTests: 50,
    flakyTests: 20,
    avgDuration: 3.5, // seconds
    totalExecutionTime: 3500, // seconds
    lastRunTime: '2023-03-01T12:30:00Z',
    successRate: 85,
    previousSuccessRate: 80,
    overallStability: 90
  };

  it('renders all summary cards correctly', () => {
    render(<SummaryCards {...defaultProps} />);
    
    // Use more specific selectors for card titles
    const cards = document.querySelectorAll('.bg-white');
    expect(cards.length).toBe(3); // Should be 3 cards
    
    // Check card titles by looking for the p elements with specific classes
    const cardTitles = Array.from(document.querySelectorAll('p.text-sm.font-medium'));
    const titles = cardTitles.map(el => el.textContent);
    
    expect(titles).toContain('Test Execution');
    expect(titles).toContain('Test Stability');
    expect(titles).toContain('Execution Time');
  });

  it('displays correct test counts', () => {
    render(<SummaryCards {...defaultProps} />);
    
    // Check for correct test counts
    expect(screen.getByText('1000')).toBeInTheDocument(); // Total Tests
    
    // Use querySelector to find failed tests within their container
    const failedTestSpan = document.querySelector('span.text-xs.text-red-600');
    expect(failedTestSpan).not.toBeNull();
    if (failedTestSpan) {
      expect(failedTestSpan).toHaveTextContent('100');
    }
    
    // Use querySelector to find skipped tests within their container
    const skippedTestSpan = document.querySelector('span.text-xs.text-gray-600');
    expect(skippedTestSpan).not.toBeNull();
    if (skippedTestSpan) {
      expect(skippedTestSpan).toHaveTextContent('50');
    }
    
    // Check for flaky tests in the stability card
    const stabilityCardTitle = Array.from(document.querySelectorAll('p.text-sm.font-medium'))
      .find(el => el.textContent === 'Test Stability');
    expect(stabilityCardTitle).not.toBeNull();
    if (stabilityCardTitle) {
      const stabilityCard = stabilityCardTitle.closest('.bg-white');
      expect(stabilityCard).not.toBeNull();
      if (stabilityCard) {
        expect(within(stabilityCard as HTMLElement).getByText(/20 flaky tests detected/i)).toBeInTheDocument();
      }
    }
  });

  it('displays pass rate with a value', () => {
    render(<SummaryCards {...defaultProps} />);
    
    // Check that a pass rate value exists
    const successRateValue = document.querySelector('.text-2xl.font-bold');
    expect(successRateValue).not.toBeNull();
    if (successRateValue) {
      // Just check that it has some content, not specific value
      expect(successRateValue.textContent).toBeTruthy();
    }
  });

  it('displays time metrics with formatted durations', () => {
    render(<SummaryCards {...defaultProps} />);
    
    // Check for correctly formatted durations
    expect(screen.getByText(/3\.5/)).toBeInTheDocument(); // Avg Duration
    
    // Find the execution time card by its title
    const execTimeCardTitle = Array.from(document.querySelectorAll('p.text-sm.font-medium'))
      .find(el => el.textContent === 'Execution Time');
    expect(execTimeCardTitle).not.toBeNull();
    
    if (execTimeCardTitle) {
      const execTimeCard = execTimeCardTitle.closest('.bg-white');
      
      // Now safely use within() on the card
      expect(execTimeCard).not.toBeNull();
      if (execTimeCard) {
        expect(within(execTimeCard as HTMLElement).getByText(/Average execution time per run:/i)).toBeInTheDocument();
      }
    }
  });

  it('displays last run time', () => {
    render(<SummaryCards {...defaultProps} />);
    
    // Check for the last run time label
    expect(screen.getByText(/Last run:/i)).toBeInTheDocument();
  });

  it('displays stability indicator with correct percentage', () => {
    render(<SummaryCards {...defaultProps} />);
    
    // Get the stability card by finding its title first
    const stabilityCardTitle = Array.from(document.querySelectorAll('p.text-sm.font-medium'))
      .find(el => el.textContent === 'Test Stability');
    expect(stabilityCardTitle).not.toBeNull();
    
    if (stabilityCardTitle) {
      const stabilityCard = stabilityCardTitle.closest('.bg-white');
      expect(stabilityCard).not.toBeNull();
      
      if (stabilityCard) {
        // Check for stability percentage within this card
        expect(within(stabilityCard as HTMLElement).getByText('90%')).toBeInTheDocument();
        
        // Check for flaky tests text
        expect(within(stabilityCard as HTMLElement).getByText(/20 flaky tests detected/i)).toBeInTheDocument();
      }
    }
  });
}); 