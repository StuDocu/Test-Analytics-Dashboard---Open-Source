export const xmlTestCaseResultStatus = {
    "passed": "passed",
    "failed": "failed",
    "skipped": "skipped",
    "warning": "warning"
} as const;
export type XmlTestCaseResultStatus = (typeof xmlTestCaseResultStatus)[keyof typeof xmlTestCaseResultStatus];
export const xmlTestCaseResultLayer = {
    "backend-unit": "backend-unit",
    "backend-integration": "backend-integration",
    "api": "api"
} as const;
export type XmlTestCaseResultLayer = (typeof xmlTestCaseResultLayer)[keyof typeof xmlTestCaseResultLayer];
export type XmlTestCaseResult = {
    /**
     * @type string
    */
    name: string;
    /**
     * @type string
    */
    class: string;
    /**
     * @type string
    */
    file: string;
    /**
     * @type number
    */
    line: number;
    /**
     * @type number
    */
    assertions: number;
    /**
     * @type number
    */
    time: number;
    /**
     * @type string
    */
    status: XmlTestCaseResultStatus;
    /**
     * @type string | undefined
    */
    layer?: XmlTestCaseResultLayer;
    /**
     * @type object | undefined
    */
    failure?: {
        /**
         * @type string | undefined
        */
        message?: string;
        /**
         * @type string | undefined
        */
        content?: string;
    };
    /**
     * @type object | undefined
    */
    warning?: {
        /**
         * @type string | undefined
        */
        type?: string;
        /**
         * @type string | undefined
        */
        message?: string;
        /**
         * @type string | undefined
        */
        content?: string;
    };
};