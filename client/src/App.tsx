import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LoadingSpinner } from './components/common/LoadingSpinner';
import { Header } from './components/common/Header';
import { useFeatureFlags } from './config/featureFlags';

// Lazy load pages for better initial load performance
const TestAnalyticsPage = lazy(() => import('./pages/TestAnalyticsPage').then(module => ({ default: module.TestAnalyticsPage })));
const TestPyramidsPage = lazy(() => import('./pages/TestPyramidsPage').then(module => ({ default: module.TestPyramidsPage })));
const BugTrackerPage = lazy(() => import('./pages/BugTrackerPage').then(module => ({ default: module.BugTracker })));

function App() {
  const { flags } = useFeatureFlags();

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="container mx-auto py-4 px-2 md:px-0">
          <Suspense fallback={<LoadingSpinner message="Loading page..." />}>
            <Routes>
              <Route path="/" element={<TestAnalyticsPage />} />
              <Route path="/test-analytics" element={<Navigate to="/" replace />} />
              {flags.enableTestPyramid && (
                <Route path="/test-pyramids" element={<TestPyramidsPage />} />
              )}
              {flags.enableBugTracker && (
                <Route path="/bug-tracker" element={<BugTrackerPage />} />
              )}
            </Routes>
          </Suspense>
        </main>
      </div>
    </ErrorBoundary>
  );
}

export default App;
