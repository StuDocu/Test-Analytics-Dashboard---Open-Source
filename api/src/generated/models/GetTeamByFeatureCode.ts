import type { ApiError } from "./ApiError";

 export type GetTeamByFeatureCodePathParams = {
    /**
     * @description Feature code to look up (e.g., FTR-123)
     * @type string
    */
    featureCode: string;
};
/**
 * @description Team information for the feature code (returns \'Unassigned\' if no team found)
*/
export type GetTeamByFeatureCode200 = {
    /**
     * @type string | undefined
    */
    featureCode?: string;
    /**
     * @description Team name or \'Unassigned\' if no team found
     * @type string | undefined
    */
    team?: string;
};
/**
 * @description Server error
*/
export type GetTeamByFeatureCode500 = ApiError;
/**
 * @description Team information for the feature code (returns \'Unassigned\' if no team found)
*/
export type GetTeamByFeatureCodeQueryResponse = {
    /**
     * @type string | undefined
    */
    featureCode?: string;
    /**
     * @description Team name or \'Unassigned\' if no team found
     * @type string | undefined
    */
    team?: string;
};
export type GetTeamByFeatureCodeQuery = {
    Response: GetTeamByFeatureCodeQueryResponse;
    PathParams: GetTeamByFeatureCodePathParams;
    Errors: GetTeamByFeatureCode500;
};