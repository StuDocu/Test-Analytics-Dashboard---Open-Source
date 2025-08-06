import type { TestSuite } from "./TestSuite";
import type { TestDurationData } from "./TestDurationData";

 export type DetailedTestReport = {
    /**
     * @type array
    */
    testSuites: TestSuite[];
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
    flakyTests: number;
    /**
     * @type number
    */
    skippedTests: number;
    /**
     * @type number
    */
    averageDurationPerTest: number;
    /**
     * @type number
    */
    overallExecutionTime: number;
    /**
     * @type string
    */
    lastRunTime: string;
    /**
     * @type number
    */
    overallSuccessRate: number;
    /**
     * @type number
    */
    overallStability: number;
    /**
     * @type array
    */
    testDurations: TestDurationData[];
};