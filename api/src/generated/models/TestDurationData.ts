import type { TestStatus } from "./TestStatus";

 export type TestDurationData = {
    /**
     * @type string
    */
    name: string;
    /**
     * @type number
    */
    duration: number;
    /**
     * @type string
    */
    status: TestStatus;
    /**
     * @type string
    */
    title: string;
    /**
     * @type string
    */
    file: string;
    /**
     * @type array
    */
    tags: string[];
};