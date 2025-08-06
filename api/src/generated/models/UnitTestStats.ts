export type UnitTestStats = {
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
    totalDuration: number;
    /**
     * @type string, date-time
    */
    startTime: string;
    /**
     * @type boolean
    */
    success: boolean;
};