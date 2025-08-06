import type { DetailedTestReport } from "./DetailedTestReport";
import type { ApiError } from "./ApiError";

 /**
 * @description Detailed integration test report
*/
export type GetIntegrationTestReport200 = DetailedTestReport;
/**
 * @description Server error
*/
export type GetIntegrationTestReport500 = ApiError;
/**
 * @description Detailed integration test report
*/
export type GetIntegrationTestReportQueryResponse = DetailedTestReport;
export type GetIntegrationTestReportQuery = {
    Response: GetIntegrationTestReportQueryResponse;
    Errors: GetIntegrationTestReport500;
};