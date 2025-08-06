export type Error = {
    /**
     * @type string
    */
    message: string;
    /**
     * @type string | undefined
    */
    code?: string;
    /**
     * @type integer | undefined
    */
    status?: number;
};