// @ts-nocheck
import client from "../../client";
import type { ResponseConfig } from "../../client";
import type { GetDetailedTestReportQueryResponse } from "../models/GetDetailedTestReport";

 /**
 * @summary Get detailed test report
 * @link /reports/detailed
 */
export async function getDetailedTestReport(options: Partial<Parameters<typeof client>[0]> = {}): Promise<ResponseConfig<GetDetailedTestReportQueryResponse>["data"]> {
    const res = await client<GetDetailedTestReportQueryResponse>({ method: "get", url: `/reports/detailed`, baseURL: "/api", ...options });
    return res.data;
}