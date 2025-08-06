import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../common/card';
import { MetricHeader } from './MetricHeader';
import { MetricValue } from './MetricValue';
import { TestStatusBadge } from './TestStatusBadge';
import { CheckCircle2, XCircle, Minus, BarChart2 } from 'lucide-react';
import { TestType } from '../../../types';

interface TestExecutionCardProps {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  onClick: () => void;
  testType?: TestType;
}

export const TestExecutionCard: React.FC<TestExecutionCardProps> = ({
  totalTests,
  passedTests,
  failedTests,
  skippedTests,
  onClick,
  testType = 'e2e'
}) => (
  <Card onClick={onClick} className="cursor-pointer hover:bg-gray-50 transition-colors">
    <CardHeader>
      <MetricHeader title="Test Execution" tooltip="Overview of test execution results" />
    </CardHeader>
    <CardContent>
      <div className="flex justify-between items-start">
        <div>
          <div className="text-2xl font-bold">{totalTests}</div>
          <div className="flex gap-3 mt-2">
            <TestStatusBadge icon={CheckCircle2} count={passedTests} label="passed" color="text-green-600" />
            <TestStatusBadge icon={XCircle} count={failedTests} label="failed" color="text-red-600" />
            <TestStatusBadge icon={Minus} count={skippedTests} label="skipped" color="text-gray-600" />
          </div>
        </div>
        <BarChart2 className="h-8 w-8 text-blue-500" />
      </div>
    </CardContent>
  </Card>
); 
