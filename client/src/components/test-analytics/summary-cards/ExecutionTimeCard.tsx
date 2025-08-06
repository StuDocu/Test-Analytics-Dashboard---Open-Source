import React from 'react';
import { Card, CardContent } from '../../common/card';
import { ClockIcon } from 'lucide-react';
import { MetricHeader } from './MetricHeader';

interface ExecutionTimeCardProps {
  avgDuration: number;
  totalExecutionTime: number;
  lastRunTime: string;
  onClick: () => void;
  testType?: 'e2e' | 'integration' | 'backend';
}

// Helper function to format duration in a readable way
export const formatDuration = (seconds: number): string => {
  // If less than 60 seconds, display as seconds
  if (seconds < 60) {
    return `${seconds.toFixed(1)}s`;
  }
  
  // If 60 seconds or more, display as minutes and seconds
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60); // Round to whole seconds
  
  // If over an hour, display as hours and minutes
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  }
  
  // If exactly whole minutes with no seconds, just show minutes
  if (remainingSeconds === 0) {
    return `${minutes}m`;
  }
  
  // Otherwise show minutes and seconds - making sure seconds is always a whole number
  return `${minutes}m ${remainingSeconds}s`;
};

export const ExecutionTimeCard: React.FC<ExecutionTimeCardProps> = ({
  avgDuration,
  totalExecutionTime,
  lastRunTime,
  onClick
}) => (
  <Card 
    onClick={onClick}
    className="cursor-pointer transition-transform hover:scale-[1.02]"
  >
    <CardContent className="pt-6">
      <MetricHeader 
        title="Execution Time" 
        tooltip="Metrics about test execution times. Average duration per test is calculated as: total execution time / number of non-skipped tests. Average execution time per run is the typical duration of a complete build execution." 
      />
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold">{avgDuration.toFixed(1)}s</div>
          <div className="text-xs text-gray-600 mt-2">
            Average duration per test
          </div>
          <div className="text-xs text-purple-500 mt-1">
            Average execution time per run: {formatDuration(totalExecutionTime)}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Last run: {new Date(lastRunTime).toLocaleTimeString()}
          </div>
        </div>
        <ClockIcon className="h-8 w-8 text-purple-500" />
      </div>
    </CardContent>
  </Card>
); 