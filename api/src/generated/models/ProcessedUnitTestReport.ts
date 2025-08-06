export type ProcessedUnitTestReport = {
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
     * @type number
    */
    successRate: number;
    /**
     * @type number
    */
    overallStability: number;
    /**
     * @type number
    */
    averageDurationPerTest: number;
    /**
     * @type string, date-time
    */
    lastRunTime: string;
    /**
     * @type number
    */
    flakyTests: number;
    /**
     * @type array
    */
    testSuites: {
        /**
         * @type string | undefined
        */
        name?: string;
        /**
         * @type array | undefined
        */
        tests?: {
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
            status?: string;
            /**
             * @type number | undefined
            */
            duration?: number;
            /**
             * @type string | undefined
            */
            featureCode?: string;
            /**
             * @type string | undefined
            */
            team?: string;
        }[];
        /**
         * @type number | undefined
        */
        passRate?: number;
        /**
         * @type number | undefined
        */
        duration?: number;
        /**
         * @type number | undefined
        */
        stability?: number;
        /**
         * @type boolean | undefined
        */
        isFlaky?: boolean;
        /**
         * @type array | undefined
        */
        tags?: string[];
        /**
         * @type array | undefined
        */
        teams?: string[];
    }[];
    /**
     * @type object
    */
    testsByTeam: {
        [key: string]: {
            /**
             * @type number | undefined
            */
            total?: number;
            /**
             * @type number | undefined
            */
            passed?: number;
            /**
             * @type number | undefined
            */
            failed?: number;
            /**
             * @type number | undefined
            */
            skipped?: number;
            /**
             * @type number | undefined
            */
            duration?: number;
            /**
             * @type array | undefined
            */
            tests?: {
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
                status?: string;
                /**
                 * @type number | undefined
                */
                duration?: number;
                /**
                 * @type string | undefined
                */
                featureCode?: string;
                /**
                 * @type string | undefined
                */
                team?: string;
            }[];
        };
    };
    /**
     * @type array
    */
    testsWithoutTeam: {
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
        status?: string;
        /**
         * @type number | undefined
        */
        duration?: number;
        /**
         * @type string | undefined
        */
        featureCode?: string;
    }[];
    /**
     * @description Mapping of feature codes to team names
     * @type object
    */
    featureCodeMapping: {
        [key: string]: string;
    };
    /**
     * @type array
    */
    teams: string[];
};