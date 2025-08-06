import React from 'react';
import TestPyramid from '../components/test-pyramid/TestPyramid';
import { useTestPyramid } from '../hooks';
import { createApiError } from '../utils/apiUtils';
import { ErrorDisplay } from '../components/common/ErrorDisplay';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const TestPyramidsPage: React.FC = () => {
  const { data, isLoading, error } = useTestPyramid();

  const handleSectionClick = (section: string) => {
    // Handle section click if needed
  };

  if (isLoading) {
    return (
      <LoadingSpinner message="Loading Test Pyramids... " />
    );
  }

  if (error || !data) {
    return <ErrorDisplay error={createApiError(error || "Failed to load test pyramid data")} title="Test Pyramid Error" />;
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Test Distribution Analysis</h1>
        <p className="text-gray-600">
          Visualize and compare the current and ideal test distribution across frontend and backend
        </p>
      </header>

      <TestPyramid
        backend={data.backend}
        frontend={data.frontend}
        onSectionClick={handleSectionClick}
      />
    </div>
  );
}; 