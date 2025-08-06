export const testStatus = {
    "PASSED": "PASSED",
    "FAILED": "FAILED",
    "SKIPPED": "SKIPPED",
    "FLAKY": "FLAKY"
} as const;
export type TestStatus = (typeof testStatus)[keyof typeof testStatus];