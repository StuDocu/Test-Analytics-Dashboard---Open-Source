import type { TestStatus } from "./TestStatus";
import type { TestLayer } from "./TestLayer";

 export type TestResult = {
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
    status: TestStatus;
    /**
     * @type number
    */
    duration: number;
    /**
     * @type string, date-time
    */
    timestamp: string;
    /**
     * @type string | undefined
    */
    suite?: string;
    /**
     * @type string | undefined
    */
    errorMessage?: string;
    /**
     * @type string | undefined
    */
    stackTrace?: string;
    /**
     * @type string | undefined
    */
    layer?: TestLayer;
};