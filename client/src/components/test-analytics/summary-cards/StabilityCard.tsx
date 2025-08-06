import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../common/card';
import { MetricHeader } from './MetricHeader';
import { MetricValue } from './MetricValue';
import { Shield } from 'lucide-react';
import { TestType } from '../../../types';
import { ActivityIcon } from 'lucide-react';
import { formatPercentage } from '../../../utils/formatters';

interface StabilityCardProps {
  overallStability: number;
  flakyTests: number;
  totalTests: number;
  onClick: () => void;
  testType?: TestType;
}

export const StabilityCard: React.FC<StabilityCardProps> = ({
  overallStability,
  flakyTests,
  totalTests,
  onClick,
  testType = 'e2e'
}) => {
  // Both integration and e2e tests now use percentage format (0-100)
  const displayValue = overallStability;

  // Calculate flaky percentage safely (avoid division by zero)
  const flakyPercentage = totalTests > 0 ? (flakyTests / totalTests) * 100 : 0;

  return (
    <Card 
      onClick={onClick}
      className="cursor-pointer transition-transform hover:scale-[1.02]"
    >
      <CardContent className="pt-6">
        <MetricHeader 
          title="Test Stability" 
          tooltip="Percentage of tests that are stable (non-flaky). A test is considered flaky if it produces different results across multiple runs under the same conditions." 
        />
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold text-orange-500">
              {formatPercentage(displayValue)}
            </div>
            <div className="text-sm text-orange-500 mt-1">
              {flakyTests > 0 ? `${flakyTests} flaky ${flakyTests === 1 ? 'test' : 'tests'} detected` : 'No flaky tests detected'}
            </div>
            <div className="text-xs text-gray-600 mt-1">
              {flakyTests > 0 
                ? `${formatPercentage(flakyPercentage)} of total tests are flaky` 
                : 'All tests are stable'}
            </div>
          </div>
          <ActivityIcon className="h-8 w-8 text-orange-500" />
        </div>
      </CardContent>
    </Card>
  );
}; 