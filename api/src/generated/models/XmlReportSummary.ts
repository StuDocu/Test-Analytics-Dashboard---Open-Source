import type { XmlTestSuiteResult } from "./XmlTestSuiteResult";

 export type XmlReportSummary = {
    /**
     * @type number
    */
    totalTests: number;
    /**
     * @type number
    */
    passedTests: number;
    /**
     * @type number
    */
    failedTests: number;
    /**
     * @type number
    */
    skippedTests: number;
    /**
     * @type number
    */
    warningTests: number;
    /**
     * @type number
    */
    errors: number;
    /**
     * @type number
    */
    warnings: number;
    /**
     * @type number
    */
    executionTime: number;
    /**
     * @type array
    */
    testSuites: XmlTestSuiteResult[];
    /**
     * @type array
    */
    suitesWithWarnings: {
        /**
         * @type string
        */
        name: string;
        /**
         * @type number
        */
        warnings: number;
        /**
         * @type array
        */
        warningTestCases: {
            /**
             * @type string
            */
            name: string;
            /**
             * @type object
            */
            warning: {
                /**
                 * @type string
                */
                type: string;
                /**
                 * @type string
                */
                message: string;
                /**
                 * @type string
                */
                content: string;
            };
        }[];
    }[];
};