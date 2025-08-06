// @ts-nocheck
import client from "../../client";
import type { ResponseConfig } from "../../client";
import type { GetTeamByFeatureCodeQueryResponse, GetTeamByFeatureCodePathParams } from "../models/GetTeamByFeatureCode";

 /**
 * @summary Get team by feature code
 * @link /unit-tests/feature-ownership/:featureCode
 */
export async function getTeamByFeatureCode(featureCode: GetTeamByFeatureCodePathParams["featureCode"], options: Partial<Parameters<typeof client>[0]> = {}): Promise<ResponseConfig<GetTeamByFeatureCodeQueryResponse>["data"]> {
    const res = await client<GetTeamByFeatureCodeQueryResponse>({ method: "get", url: `/unit-tests/feature-ownership/${featureCode}`, baseURL: "/api", ...options });
    return res.data;
}