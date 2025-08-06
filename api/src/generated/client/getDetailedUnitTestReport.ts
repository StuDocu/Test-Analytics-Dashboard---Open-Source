// @ts-nocheck
import client from "../../client";
import type { ResponseConfig } from "../../client";
import type { GetDetailedUnitTestReportQueryResponse } from "../models/GetDetailedUnitTestReport";

 /**
 * @description Fetch the latest unit test report from S3 and process it with comprehensive analytics includingteam mapping, flakiness detection, stability metrics, and suite-level analysis.
 * @summary Get detailed unit test report with comprehensive analytics
 * @link /unit-tests/detailed
 */
export async function getDetailedUnitTestReport(options: Partial<Parameters<typeof client>[0]> = {}): Promise<ResponseConfig<GetDetailedUnitTestReportQueryResponse>["data"]> {
    const res = await client<GetDetailedUnitTestReportQueryResponse>({ method: "get", url: `/unit-tests/detailed`, baseURL: "/api", ...options });
    return res.data;
}