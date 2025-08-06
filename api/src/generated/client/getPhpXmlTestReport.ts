// @ts-nocheck
import client from "../../client";
import type { ResponseConfig } from "../../client";
import type { GetPhpXmlTestReportQueryResponse } from "../models/GetPhpXmlTestReport";

 /**
 * @summary Get parsed PHP test XML report with test count by layer
 * @link /reports/php-xml
 */
export async function getPhpXmlTestReport(options: Partial<Parameters<typeof client>[0]> = {}): Promise<ResponseConfig<GetPhpXmlTestReportQueryResponse>["data"]> {
    const res = await client<GetPhpXmlTestReportQueryResponse>({ method: "get", url: `/reports/php-xml`, baseURL: "/api", ...options });
    return res.data;
}