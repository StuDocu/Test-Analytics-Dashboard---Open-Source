import React from 'react';
import { formatPercentage } from '../../../utils/formatters';
import { formatDuration } from './ExecutionTimeCard';
import { TestType } from '../../../types';

interface MetricDetailProps {
  label: string;
  value: string | number;
}

const MetricDetail: React.FC<MetricDetailProps> = ({ label, value }) => (
  <div className="bg-white/90 p-4 rounded-lg shadow">
    <h4 className="text-sm font-medium text-gray-600 mb-2">{label}</h4>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
  </div>
);

interface ExplanationSectionProps {
  title: string;
  children: React.ReactNode;
  bgColor?: string;
}

const ExplanationSection: React.FC<ExplanationSectionProps> = ({ 
  title, 
  children, 
  bgColor = "bg-blue-50" 
}) => (
  <div className="space-y-4">
    <h4 className="text-sm font-medium text-gray-600">{title}</h4>
    <div className={`${bgColor} p-4 rounded-lg space-y-3`}>
      {children}
    </div>
  </div>
);

interface MetricModalContentProps {
  metric: 'execution' | 'duration' | 'stability';
  data: {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    skippedTests: number;
    avgDuration: number;
    totalExecutionTime: number;
    overallStability: number;
    flakyTests: number;
    lastRunTime: string;
  };
  testType?: TestType;
}

export function getMetricModalContent({ metric, data, testType = 'e2e' }: MetricModalContentProps) {
  // Both integration and e2e tests now use percentage format (0-100)
  const adjustedStability = data.overallStability;

  switch (metric) {
    case 'execution':
      return {
        title: 'Test Execution Analysis',
        content: (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MetricDetail label="Passed Tests" value={data.passedTests} />
              <MetricDetail label="Failed Tests" value={data.failedTests} />
              <MetricDetail label="Skipped Tests" value={data.skippedTests} />
            </div>
            <section className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-gray-600">How are these metrics calculated?</h4>
              <div className="mt-2 space-y-2">
                <p className="text-sm text-gray-700">
                  <strong>Test Execution:</strong> Total number of tests run in the latest test cycle.
                </p>
                <p className="text-sm text-gray-700">
                  <strong>Test Status:</strong> Tests are categorized as passed, failed, or skipped based on their execution results.
                </p>
              </div>
            </section>
          </div>
        )
      };

    case 'duration':
      return {
        title: 'Test Duration Analysis',
        content: (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/90 p-4 rounded-lg shadow">
                <h4 className="text-sm font-medium text-gray-600 mb-2">Average Duration</h4>
                <p className="text-2xl font-bold text-gray-900">{data.avgDuration.toFixed(1)}s</p>
              </div>
              <div className="bg-white/90 p-4 rounded-lg shadow">
                <h4 className="text-sm font-medium text-gray-600 mb-2">Total Execution Time</h4>
                <p className="text-2xl font-bold text-gray-900">{formatDuration(data.totalExecutionTime)}</p>
              </div>
            </div>
            <section className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-gray-600">How are these metrics calculated?</h4>
              <div className="mt-2 space-y-2">
                <p className="text-sm text-gray-700">
                  <strong>Average Duration:</strong> Total execution time of all non-skipped tests divided by the number of non-skipped tests.
                </p>
                <p className="text-sm text-gray-700">
                  <strong>Total Execution Time:</strong> Sum of all test execution times plus setup and teardown phases.
                </p>
              </div>
            </section>
          </div>
        )
      };

    case 'stability':
      return {
        title: 'Test Stability Analysis',
        content: (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <MetricDetail 
                label="Overall Stability" 
                value={formatPercentage(adjustedStability)} 
              />
              <MetricDetail 
                label="Flaky Tests" 
                value={data.flakyTests} 
              />
            </div>
            <ExplanationSection 
              title="How are these metrics calculated?" 
              bgColor="bg-orange-50"
            >
              <p className="text-sm text-gray-700">
                <strong>Overall Stability:</strong> Calculated as ((total tests - flaky tests) / total tests) × 100, analyzing up to 100 recent test runs per test.
              </p>
              <p className="text-sm text-gray-700">
                <strong>Flaky Test Detection:</strong> A test is marked as flaky if it has inconsistent results in its recent execution history:
                <ul className="list-disc list-inside mt-2 ml-2">
                  <li>Has both passed and failed outcomes in its history</li>
                  <li>Shows a pass rate between 0% and 100% (neither fully passing nor fully failing)</li>
                  <li>May be affected by race conditions, timing issues, or environmental factors</li>
                </ul>
              </p>
              <p className="text-sm text-gray-700 mt-2">
                <strong>Flaky Percentage:</strong> Represents what portion of your total test suite is affected by flakiness: (flaky tests / total tests) × 100.
              </p>
            </ExplanationSection>
          </div>
        )
      };

    default:
      return {
        title: '',
        content: null
      };
  }
} 