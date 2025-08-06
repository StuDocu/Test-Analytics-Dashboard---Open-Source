// @ts-nocheck
import client from "../../client";
import type { ResponseConfig } from "../../client";
import type { GetFeatureOwnershipQueryResponse } from "../models/GetFeatureOwnership";

 /**
 * @summary Get all feature ownership mappings
 * @link /unit-tests/feature-ownership
 */
export async function getFeatureOwnership(options: Partial<Parameters<typeof client>[0]> = {}): Promise<ResponseConfig<GetFeatureOwnershipQueryResponse>["data"]> {
    const res = await client<GetFeatureOwnershipQueryResponse>({ method: "get", url: `/unit-tests/feature-ownership`, baseURL: "/api", ...options });
    return res.data;
}