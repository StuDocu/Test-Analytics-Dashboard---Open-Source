import type { SonarQubeMetrics } from "./SonarQubeMetrics";

 /**
 * @description SonarQube metrics
*/
export type GetSonarTestReport200 = SonarQubeMetrics;
/**
 * @description SonarQube metrics
*/
export type GetSonarTestReportQueryResponse = SonarQubeMetrics;
export type GetSonarTestReportQuery = {
    Response: GetSonarTestReportQueryResponse;
};