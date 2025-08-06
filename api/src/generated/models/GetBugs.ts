import type { BugData } from "./BugData";
import type { Error } from "./Error";

 export type GetBugsHeaderParams = {
    /**
     * @default "application/json"
     * @type string
    */
    "Content-Type": string;
};
/**
 * @description Successful response
*/
export type GetBugs200 = BugData[];
/**
 * @description Bad request
*/
export type GetBugs400 = Error;
/**
 * @description Successful response
*/
export type GetBugsQueryResponse = BugData[];
export type GetBugsQuery = {
    Response: GetBugsQueryResponse;
    HeaderParams: GetBugsHeaderParams;
    Errors: GetBugs400;
};