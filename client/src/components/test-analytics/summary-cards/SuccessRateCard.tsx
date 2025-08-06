import React from 'react';
import { TrendingUpIcon } from 'lucide-react';
import { Card, CardContent } from '../../common/card';
import { formatPercentage } from '../../../utils/formatters';
import { MetricHeader } from './MetricHeader';
import { MetricValue } from './MetricValue';

interface SuccessRateCardProps {
  successRate: number;
  previousSuccessRate: number;
  onClick: () => void;
  testType?: 'e2e' | 'integration';
}

export const SuccessRateCard: React.FC<SuccessRateCardProps> = ({
  successRate,
  previousSuccessRate,
  onClick,
  testType = 'e2e'
}) => {
  // Both integration and e2e tests now use percentage format (0-100)
  const displayValue = successRate;
  const displayPrevious = previousSuccessRate;
  const trendValue = successRate - previousSuccessRate;

  return (
    <Card 
      onClick={onClick}
      className="cursor-pointer transition-transform hover:scale-[1.02]"
    >
      <CardContent className="pt-6">
        <MetricHeader 
          title="Success Rate" 
          tooltip="Percentage of tests that passed in the latest run. Calculation: (passed tests / total non-skipped tests) × 100" 
        />
        <MetricValue
          value={formatPercentage(displayValue)}
          trend={trendValue}
          subtitle={`vs ${formatPercentage(displayPrevious)} last run`}
          color="text-green-600"
          icon={TrendingUpIcon}
          iconColor="text-green-500"
        />
      </CardContent>
    </Card>
  );
}; 