// src/types/index.ts
import type {
  TestSuite,
  TestData,
  DetailedTestReport,
  BugData,
  ApiError,
  TestDurationData,
  TestStatus,
  TestLayer
} from 'test-analytics-api/generated/models';

// Re-export all types
export type {
  TestSuite,
  TestData,
  DetailedTestReport,
  BugData,
  ApiError,
  TestDurationData,
  TestStatus,
  TestLayer
};

// Additional type definitions
export interface SuitePassRate {
  suiteName: string;
  passRate: number;
  duration: number;
  isFlaky: boolean;
  layer: TestLayer;
}

export interface PyramidSection {
  layer: TestLayer;
  count: number;
  passRate: number;
  duration: number;
}

export type TestType = 'e2e' | 'integration' | 'backend';
