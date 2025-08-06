export type BugData = {
    /**
     * @type string | undefined
    */
    id?: string;
    /**
     * @type string | undefined
    */
    title?: string;
    /**
     * @type string | undefined
    */
    description?: string;
    /**
     * @type string | undefined
    */
    status?: string;
    /**
     * @type string | undefined
    */
    team?: string;
    /**
     * @type object | undefined
    */
    customFields?: {
        [key: string]: string;
    };
    /**
     * @type string | undefined
    */
    createdAt?: string;
    /**
     * @type string | undefined
    */
    updatedAt?: string;
};