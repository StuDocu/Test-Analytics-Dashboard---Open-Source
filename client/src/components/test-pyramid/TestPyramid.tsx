import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../common/card';
import { PyramidVisualization } from './PyramidVisualization';
import { PyramidSection, PyramidData } from '../../utils/apiUtils';

interface TestPyramidProps {
  backend: {
    current: PyramidData;
    ideal: PyramidData;
  };
  frontend: {
    current: PyramidData;
    ideal: PyramidData;
  };
  onSectionClick: (section: string) => void;
}

const TestPyramid: React.FC<TestPyramidProps> = ({ backend, frontend, onSectionClick }) => {
  const getBackendTotal = (data: PyramidData) => 
    data.unitTests + data.integrationTests + (data.apiTests ?? 0);

  const getFrontendTotal = (data: PyramidData) =>
    data.unitTests + data.integrationTests + (data.visualTests ?? 0) + (data.e2eTests ?? 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center">Test Pyramid Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Backend Row */}
        <div className="mb-12">
          <h3 className="text-lg font-semibold mb-6 text-center">Backend Tests</h3>
          <div className="flex justify-center gap-16">
            <div className="flex-1 max-w-md">
              <h4 className="text-sm font-medium mb-4 text-center text-gray-600">Current State</h4>
              <PyramidVisualization data={backend.current} type="Backend" state="current" />
              <div className="mt-2 text-sm text-center text-gray-600">
                Total: {getBackendTotal(backend.current)} tests
              </div>
            </div>

            <div className="flex-1 max-w-md">
              <h4 className="text-sm font-medium mb-4 text-center text-gray-600">Ideal State</h4>
              <PyramidVisualization data={backend.ideal} type="Backend" state="ideal" />
              <div className="mt-2 text-sm text-center text-gray-600">
                Total: {getBackendTotal(backend.ideal)} tests
              </div>
            </div>
          </div>
        </div>

        {/* Frontend Row */}
        <div>
          <h3 className="text-lg font-semibold mb-6 text-center">Frontend Tests</h3>
          <div className="flex justify-center gap-16">
            <div className="flex-1 max-w-md">
              <h4 className="text-sm font-medium mb-4 text-center text-gray-600">Current State</h4>
              <PyramidVisualization 
                data={frontend.current} 
                type="Frontend" 
                state="current"
                onSectionClick={onSectionClick}
              />
              <div className="mt-2 text-sm text-center text-gray-600">
                Total: {getFrontendTotal(frontend.current)} tests
              </div>
            </div>

            <div className="flex-1 max-w-md">
              <h4 className="text-sm font-medium mb-4 text-center text-gray-600">Ideal State</h4>
              <PyramidVisualization data={frontend.ideal} type="Frontend" state="ideal" />
              <div className="mt-2 text-sm text-center text-gray-600">
                Total: {getFrontendTotal(frontend.ideal)} tests
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-8 grid grid-cols-2 gap-8 px-8">
          <div>
            <h4 className="font-semibold mb-2">Backend</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span>API ({backend.current.apiTests})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span>Integration ({backend.current.integrationTests})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Unit ({backend.current.unitTests})</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Frontend</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span>E2E ({frontend.current.e2eTests})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <span>Visual ({frontend.current.visualTests})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span>Integration ({frontend.current.integrationTests})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Unit ({frontend.current.unitTests})</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TestPyramid;
