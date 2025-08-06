// @ts-nocheck
import client from "../../client";
import type { ResponseConfig } from "../../client";
import type { GetSonarTestReportQueryResponse } from "../models/GetSonarTestReport";

 /**
 * @summary Get SonarQube test metrics
 * @link /reports/sonar
 */
export async function getSonarTestReport(options: Partial<Parameters<typeof client>[0]> = {}): Promise<ResponseConfig<GetSonarTestReportQueryResponse>["data"]> {
    const res = await client<GetSonarTestReportQueryResponse>({ method: "get", url: `/reports/sonar`, baseURL: "/api", ...options });
    return res.data;
}