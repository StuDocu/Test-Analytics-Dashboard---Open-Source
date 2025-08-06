export const testDataStatus = {
    "passed": "passed",
    "failed": "failed",
    "skipped": "skipped"
} as const;
export type TestDataStatus = (typeof testDataStatus)[keyof typeof testDataStatus];
export type TestData = {
    /**
     * @type string
    */
    id: string;
    /**
     * @type string
    */
    name: string;
    /**
     * @type string
    */
    status: TestDataStatus;
    /**
     * @type number
    */
    duration: number;
    /**
     * @type string
    */
    timestamp: string;
    /**
     * @type string | undefined
    */
    errorMessage?: string;
    /**
     * @type array
    */
    tags: string[];
    /**
     * @type boolean
    */
    skipped: boolean;
    /**
     * @type number
    */
    passRate: number;
    /**
     * @description Indicates if the test has been identified as flaky
     * @type boolean | undefined
    */
    flaky?: boolean;
    /**
     * @description Report numbers where this flaky test failed (last 5)
     * @type array | undefined
    */
    failedReportNumbers?: string[];
};