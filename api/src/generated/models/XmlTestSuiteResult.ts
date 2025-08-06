import type { XmlTestCaseResult } from "./XmlTestCaseResult";

 export type XmlTestSuiteResult = {
    /**
     * @type string
    */
    name: string;
    /**
     * @type number
    */
    tests: number;
    /**
     * @type number
    */
    assertions: number;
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
    failures: number;
    /**
     * @type number
    */
    skipped: number;
    /**
     * @type number
    */
    time: number;
    /**
     * @type string | undefined
    */
    file?: string;
    /**
     * @type array | undefined
    */
    testcases?: XmlTestCaseResult[];
    /**
     * @type array | undefined
    */
    testsuites?: XmlTestSuiteResult[];
};