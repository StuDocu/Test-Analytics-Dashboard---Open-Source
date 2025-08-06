import React, { useState } from 'react';
import { TestExecutionCard } from './summary-cards/TestExecutionCard';
import { ExecutionTimeCard } from './summary-cards/ExecutionTimeCard';
import { StabilityCard } from './summary-cards/StabilityCard';
import { Modal } from '../common/Modal';
import { getMetricModalContent } from './summary-cards/MetricModalContent';
import { TestType } from '../../types';

type MetricType = 'execution' | 'duration' | 'stability';

interface SummaryCardsProps {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  flakyTests: number;
  skippedTests: number;
  avgDuration: number;
  totalExecutionTime: number;
  lastRunTime: string;
  overallStability: number;
  testType?: TestType;
  showStabilityCard?: boolean;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  totalTests,
  passedTests,
  failedTests,
  flakyTests,
  skippedTests,
  avgDuration,
  totalExecutionTime,
  lastRunTime,
  overallStability,
  testType = 'e2e',
  showStabilityCard = true
}) => {
  const [selectedMetric, setSelectedMetric] = useState<MetricType | null>(null);
  
  const modalContent = selectedMetric ? 
    getMetricModalContent({ 
      metric: selectedMetric, 
      data: {
        totalTests,
        passedTests,
        failedTests,
        flakyTests,
        skippedTests,
        avgDuration,
        totalExecutionTime,
        lastRunTime,
        overallStability
      },
      testType: testType
    }) : null;

  return (
    <>
      <div className={`grid gap-4 ${showStabilityCard ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        <TestExecutionCard 
          totalTests={totalTests}
          passedTests={passedTests}
          failedTests={failedTests}
          skippedTests={skippedTests}
          onClick={() => setSelectedMetric('execution')}
          testType={testType}
        />
        {showStabilityCard && (
          <StabilityCard 
            overallStability={overallStability}
            flakyTests={flakyTests}
            totalTests={totalTests}
            onClick={() => setSelectedMetric('stability')}
            testType={testType}
          />
        )}
        <ExecutionTimeCard 
          avgDuration={avgDuration}
          totalExecutionTime={totalExecutionTime}
          lastRunTime={lastRunTime}
          onClick={() => setSelectedMetric('duration')}
        />
      </div>

      {selectedMetric && modalContent && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedMetric(null)}
          title={modalContent.title}
        >
          {modalContent.content}
        </Modal>
      )}
    </>
  );
}; 