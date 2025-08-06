import type { XmlReportSummary } from "./XmlReportSummary";
import type { TestsByLayer } from "./TestsByLayer";
import type { ApiError } from "./ApiError";

 /**
 * @description Parsed PHP test XML report with test count by layer
*/
export type GetPhpXmlTestReport200 = {
    /**
     * @type object | undefined
    */
    summary?: XmlReportSummary;
    /**
     * @type object | undefined
    */
    testsByLayer?: TestsByLayer;
};
/**
 * @description Server error
*/
export type GetPhpXmlTestReport500 = ApiError;
/**
 * @description Parsed PHP test XML report with test count by layer
*/
export type GetPhpXmlTestReportQueryResponse = {
    /**
     * @type object | undefined
    */
    summary?: XmlReportSummary;
    /**
     * @type object | undefined
    */
    testsByLayer?: TestsByLayer;
};
export type GetPhpXmlTestReportQuery = {
    Response: GetPhpXmlTestReportQueryResponse;
    Errors: GetPhpXmlTestReport500;
};