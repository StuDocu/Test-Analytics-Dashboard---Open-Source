import type { DetailedTestReport } from "./DetailedTestReport";
import type { ApiError } from "./ApiError";

 /**
 * @description Detailed test report
*/
export type GetDetailedTestReport200 = DetailedTestReport;
/**
 * @description Server error
*/
export type GetDetailedTestReport500 = ApiError;
/**
 * @description Detailed test report
*/
export type GetDetailedTestReportQueryResponse = DetailedTestReport;
export type GetDetailedTestReportQuery = {
    Response: GetDetailedTestReportQueryResponse;
    Errors: GetDetailedTestReport500;
};