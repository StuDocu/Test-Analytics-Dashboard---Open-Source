import React from 'react';
import { Card, CardContent } from '../common/card';
import { CustomTooltip } from '../common/CustomTooltip';
import { Info } from 'lucide-react';

interface TestPyramidProps {
  backend: {
    unitTests: number;
    integrationTests: number;
    e2eTests: number;
  };
  frontend: {
    unitTests: number;
    integrationTests: number;
    e2eTests: number;
  };
  onSectionClick?: (section: string) => void;
}

export const TestPyramid: React.FC<TestPyramidProps> = ({
  backend,
  frontend,
  onSectionClick,
}) => {
  const totalTests = {
    backend: backend.unitTests + backend.integrationTests + backend.e2eTests,
    frontend: frontend.unitTests + frontend.integrationTests + frontend.e2eTests,
  };

  const getPercentage = (count: number, total: number) => {
    return total === 0 ? 0 : Math.round((count / total) * 100);
  };

  const renderPyramidSection = (
    label: string,
    count: number,
    total: number,
    color: string,
    tooltipContent: string
  ) => {
    const width = getPercentage(count, total);
    
    return (
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1">
          <div className="h-8 bg-gray-100 rounded-lg overflow-hidden">
            <div
              className={`h-full ${color}`}
              style={{ width: `${width}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-1 min-w-[100px]">
          <span className="text-sm">{label}</span>
          <CustomTooltip content={tooltipContent}>
            <Info className="h-4 w-4 text-gray-400 cursor-help" />
          </CustomTooltip>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardContent>
            <h3 className="text-lg font-semibold mb-4">Backend Test Distribution</h3>
            <div className="flex flex-col gap-2">
              {renderPyramidSection(
                'E2E Tests',
                backend.e2eTests,
                totalTests.backend,
                'bg-red-500',
                'End-to-end tests that verify the entire system'
              )}
              {renderPyramidSection(
                'Integration Tests',
                backend.integrationTests,
                totalTests.backend,
                'bg-yellow-500',
                'Tests that verify the interaction between components'
              )}
              {renderPyramidSection(
                'Unit Tests',
                backend.unitTests,
                totalTests.backend,
                'bg-green-500',
                'Tests that verify individual units of code'
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <h3 className="text-lg font-semibold mb-4">Frontend Test Distribution</h3>
            <div className="flex flex-col gap-2">
              {renderPyramidSection(
                'E2E Tests',
                frontend.e2eTests,
                totalTests.frontend,
                'bg-red-500',
                'End-to-end tests that verify the entire UI'
              )}
              {renderPyramidSection(
                'Integration Tests',
                frontend.integrationTests,
                totalTests.frontend,
                'bg-yellow-500',
                'Tests that verify component interactions'
              )}
              {renderPyramidSection(
                'Unit Tests',
                frontend.unitTests,
                totalTests.frontend,
                'bg-green-500',
                'Tests that verify individual components'
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}; 