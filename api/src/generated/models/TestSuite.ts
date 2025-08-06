import type { TestData } from "./TestData";

 export type TestSuite = {
    /**
     * @type string
    */
    id: string;
    /**
     * @type string
    */
    name: string;
    /**
     * @type number
    */
    passRate: number;
    /**
     * @type number
    */
    duration: number;
    /**
     * @type array
    */
    tests: TestData[];
    /**
     * @type boolean
    */
    skipped: boolean;
    /**
     * @type array
    */
    tags: string[];
    /**
     * @type number
    */
    stability: number;
};