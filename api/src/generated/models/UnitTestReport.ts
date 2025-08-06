export const assertionResultsStatus = {
    "passed": "passed",
    "failed": "failed",
    "skipped": "skipped"
} as const;
export type AssertionResultsStatus = (typeof assertionResultsStatus)[keyof typeof assertionResultsStatus];
export type UnitTestReport = {
    /**
     * @type number | undefined
    */
    numFailedTestSuites?: number;
    /**
     * @type number | undefined
    */
    numFailedTests?: number;
    /**
     * @type number | undefined
    */
    numPassedTestSuites?: number;
    /**
     * @type number | undefined
    */
    numPassedTests?: number;
    /**
     * @type number | undefined
    */
    numPendingTestSuites?: number;
    /**
     * @type number | undefined
    */
    numPendingTests?: number;
    /**
     * @type number | undefined
    */
    numRuntimeErrorTestSuites?: number;
    /**
     * @type number | undefined
    */
    numTodoTests?: number;
    /**
     * @type number
    */
    numTotalTestSuites: number;
    /**
     * @type number
    */
    numTotalTests: number;
    /**
     * @type number | undefined
    */
    startTime?: number;
    /**
     * @type boolean
    */
    success: boolean;
    /**
     * @type array
    */
    testResults: {
        /**
         * @type array | undefined
        */
        assertionResults?: {
            /**
             * @type string | undefined
            */
            fullName?: string;
            /**
             * @type string | undefined
            */
            title?: string;
            /**
             * @type string | undefined
            */
            status?: AssertionResultsStatus;
            /**
             * @type number | undefined
            */
            duration?: number;
        }[];
    }[];
};