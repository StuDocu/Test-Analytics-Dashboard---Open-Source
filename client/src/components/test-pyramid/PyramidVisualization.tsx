import React from 'react';
import { PyramidData } from '../../utils/apiUtils';

interface PyramidVisualizationProps {
  data: PyramidData;
  type: 'Frontend' | 'Backend';
  state: 'current' | 'ideal';
  onSectionClick?: (section: string) => void;
}

export const PyramidVisualization: React.FC<PyramidVisualizationProps> = ({ data, type, state, onSectionClick }) => {
  const total = type === 'Backend' 
    ? data.unitTests + data.integrationTests + (data.apiTests ?? 0)
    : data.unitTests + data.integrationTests + (data.visualTests ?? 0) + (data.e2eTests ?? 0);

  const calculatePercentage = (value: number) => {
    return ((value / total) * 100).toFixed(2);
  };

  if (type === 'Backend') {
    return (
      <div className="relative w-full h-[300px] flex flex-col items-center justify-end">
        <div className="absolute" style={{ 
          top: '0',
          width: '40%',
          height: '25%',
          left: '50%',
          transform: 'translateX(-50%)'
        }}>
          <div className="h-full bg-purple-500 flex items-center justify-center text-white text-sm">
            <div className="text-center">
              API ({data.apiTests})<br/>
              <span className="text-xs">{calculatePercentage(data.apiTests ?? 0)}%</span>
            </div>
          </div>
        </div>
        <div className="absolute" style={{
          top: '25%',
          width: '65%',
          height: '35%',
          left: '50%',
          transform: 'translateX(-50%)'
        }}>
          <div className="h-full bg-blue-500 flex items-center justify-center text-white text-sm">
            <div className="text-center">
              Integration ({data.integrationTests})<br/>
              <span className="text-xs">{calculatePercentage(data.integrationTests)}%</span>
            </div>
          </div>
        </div>
        <div className="absolute" style={{
          top: '60%',
          width: '90%',
          height: '40%',
          left: '50%',
          transform: 'translateX(-50%)'
        }}>
          <div className="h-full bg-green-500 flex items-center justify-center text-white text-sm">
            <div className="text-center">
              Unit ({data.unitTests})<br/>
              <span className="text-xs">{calculatePercentage(data.unitTests)}%</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[300px] flex flex-col items-center justify-end">
      <div className="absolute" style={{ 
        top: '0',
        width: '25%',
        height: '20%',
        left: '50%',
        transform: 'translateX(-50%)'
      }}>
        <div className="h-full bg-red-500 flex items-center justify-center text-white text-sm cursor-pointer" 
          onClick={() => onSectionClick?.('frontend-e2e')}>
          <div className="text-center">
            E2E ({data.e2eTests})<br/>
            <span className="text-xs">{calculatePercentage(data.e2eTests ?? 0)}%</span>
          </div>
        </div>
      </div>
      <div className="absolute" style={{ 
        top: '20%',
        width: '35%',
        height: '20%',
        left: '50%',
        transform: 'translateX(-50%)'
      }}>
        <div className="h-full bg-amber-500 flex items-center justify-center text-white text-sm cursor-pointer" 
          onClick={() => onSectionClick?.('frontend-visual')}>
          <div className="text-center">
            Visual ({data.visualTests ?? 0})<br/>
            <span className="text-xs">{calculatePercentage(data.visualTests ?? 0)}%</span>
          </div>
        </div>
      </div>
      <div className="absolute" style={{
        top: '40%',
        width: '50%',
        height: '30%',
        left: '50%',
        transform: 'translateX(-50%)'
      }}>
        <div className="h-full bg-blue-500 flex items-center justify-center text-white text-sm cursor-pointer" 
          onClick={() => onSectionClick?.('frontend-integration')}>
          <div className="text-center">
            Integration ({data.integrationTests})<br/>
            <span className="text-xs">{calculatePercentage(data.integrationTests)}%</span>
          </div>
        </div>
      </div>
      <div className="absolute" style={{
        bottom: '0',
        width: '75%',
        height: '30%',
        left: '50%',
        transform: 'translateX(-50%)'
      }}>
        <div className="h-full bg-green-500 flex items-center justify-center text-white text-sm cursor-pointer" 
          onClick={() => onSectionClick?.('frontend-unit')}>
          <div className="text-center">
            Unit ({data.unitTests})<br/>
            <span className="text-xs">{calculatePercentage(data.unitTests)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}; 