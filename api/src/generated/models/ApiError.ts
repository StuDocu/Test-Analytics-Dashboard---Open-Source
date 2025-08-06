export type ApiError = {
    /**
     * @type string
    */
    message: string;
    /**
     * @type string
    */
    status: string;
    /**
     * @type string | undefined
    */
    code?: string;
    /**
     * @type string | undefined
    */
    source?: string;
    /**
     * @type number | undefined
    */
    statusCode?: number;
    /**
     * @type object | undefined
    */
    details?: {
        [key: string]: any;
    };
};