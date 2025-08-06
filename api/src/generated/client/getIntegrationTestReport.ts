// @ts-nocheck
import client from "../../client";
import type { ResponseConfig } from "../../client";
import type { GetIntegrationTestReportQueryResponse } from "../models/GetIntegrationTestReport";

 /**
 * @summary Get detailed integration test report
 * @link /reports/integration
 */
export async function getIntegrationTestReport(options: Partial<Parameters<typeof client>[0]> = {}): Promise<ResponseConfig<GetIntegrationTestReportQueryResponse>["data"]> {
    const res = await client<GetIntegrationTestReportQueryResponse>({ method: "get", url: `/reports/integration`, baseURL: "/api", ...options });
    return res.data;
}