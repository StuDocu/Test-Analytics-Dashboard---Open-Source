export type SonarQubeMetrics = {
    /**
     * @type object
    */
    backend: {
        /**
         * @type number
        */
        unitTests: number;
        /**
         * @type number
        */
        integrationTests: number;
        /**
         * @type number
        */
        e2eTests: number;
    };
    /**
     * @type object
    */
    frontend: {
        /**
         * @type number
        */
        unitTests: number;
        /**
         * @type number
        */
        integrationTests: number;
        /**
         * @type number
        */
        e2eTests: number;
    };
};