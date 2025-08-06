import React from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../common/table';
import { formatDuration } from '../../utils/formatters';
import { CheckCircle, AlertTriangle, MinusCircle } from 'lucide-react';

export interface TestDurationDataItem {
  name: string;
  duration: number;
  status: 'PASSED' | 'FAILED' | 'SKIPPED' | 'FLAKY';
  tags?: string[];
  layer?: string;
}

interface SlowestTestsTableProps {
  testDurations: TestDurationDataItem[];
  limit?: number;
  title?: string;
  className?: string;
  isBackendTab?: boolean;
}

export const SlowestTestsTable: React.FC<SlowestTestsTableProps> = ({
  testDurations,
  limit = 10,
  title = 'Slowest Tests',
  className = '',
  isBackendTab = false,
}) => {
  // Sort by duration (descending) and take the top N tests
  const slowestTests = [...testDurations]
    .sort((a, b) => b.duration - a.duration)
    .slice(0, limit);

  // Function to get appropriate status icon and color
  const getStatusDisplay = (status: string) => {
    switch (status) {
      case 'PASSED':
        return { icon: <CheckCircle className="h-4 w-4 text-green-500" />, color: 'text-green-500', label: 'Passed', bgColor: 'bg-green-100 text-green-800' };
      case 'FAILED':
        return { icon: <AlertTriangle className="h-4 w-4 text-red-500" />, color: 'text-red-500', label: 'Failed', bgColor: 'bg-red-100 text-red-800' };
      case 'SKIPPED':
        return { icon: <MinusCircle className="h-4 w-4 text-gray-500" />, color: 'text-gray-500', label: 'Skipped', bgColor: 'bg-yellow-100 text-yellow-800' };
      case 'FLAKY':
        return { icon: <AlertTriangle className="h-4 w-4 text-yellow-500" />, color: 'text-yellow-500', label: 'Flaky', bgColor: 'bg-purple-100 text-purple-800' };
      default:
        return { icon: <CheckCircle className="h-4 w-4 text-gray-400" />, color: 'text-gray-400', label: status, bgColor: 'bg-gray-100 text-gray-800' };
    }
  };

  return (
    <div className={`border rounded-lg ${className}`}>
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <div className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[45%]">Test Name</TableHead>
              <TableHead className="w-[15%] text-center">Duration</TableHead>
              <TableHead className="w-[15%] text-center">Status</TableHead>
              <TableHead className="w-[25%]">{isBackendTab ? 'Layer' : 'Layer / Owner Teams'}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {slowestTests.length > 0 ? (
              slowestTests.map((test, index) => {
                const statusDisplay = getStatusDisplay(test.status);
                // Create a unique key by combining name, duration, and index
                const uniqueKey = `${test.name}-${test.duration}-${index}`;
                return (
                  <TableRow 
                    key={uniqueKey}
                  >
                    <TableCell className="font-medium">
                      <div className="truncate" style={{ maxWidth: "600px", display: "block" }} title={test.name}>
                        {test.name}
                      </div>
                    </TableCell>
                    <TableCell className="text-center text-red-500 font-medium">
                      {formatDuration(test.duration)}
                    </TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusDisplay.bgColor}`}>
                        {statusDisplay.label}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {test.layer && (
                          <span 
                            className="px-2 py-1 text-xs font-medium rounded-md bg-indigo-100 text-indigo-800"
                            title={`Layer: ${test.layer}`}
                          >
                            {test.layer}
                          </span>
                        )}
                        {test.tags?.map((tag, i) => (
                          <span 
                            key={i} 
                            className="px-2 py-1 text-xs font-medium rounded-md bg-blue-100 text-blue-800"
                            title={`Owned by ${tag}`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-6 text-gray-500">
                  No test data available
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default SlowestTestsTable; 