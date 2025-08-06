import type { ProcessedUnitTestReport } from "./ProcessedUnitTestReport";
import type { ApiError } from "./ApiError";

 /**
 * @description Detailed unit test report with comprehensive analytics
*/
export type GetDetailedUnitTestReport200 = ProcessedUnitTestReport;
/**
 * @description Server error
*/
export type GetDetailedUnitTestReport500 = ApiError;
/**
 * @description Detailed unit test report with comprehensive analytics
*/
export type GetDetailedUnitTestReportQueryResponse = ProcessedUnitTestReport;
export type GetDetailedUnitTestReportQuery = {
    Response: GetDetailedUnitTestReportQueryResponse;
    Errors: GetDetailedUnitTestReport500;
};