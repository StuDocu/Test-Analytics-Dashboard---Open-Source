// @ts-nocheck
import client from "../../client";
import type { ResponseConfig } from "../../client";
import type { GetBugsQueryResponse, GetBugsHeaderParams } from "../models/GetBugs";

 /**
 * @summary Get all bugs
 * @link /bugs
 */
export async function getBugs(headers: GetBugsHeaderParams, options: Partial<Parameters<typeof client>[0]> = {}): Promise<ResponseConfig<GetBugsQueryResponse>["data"]> {
    const res = await client<GetBugsQueryResponse>({ method: "get", url: `/bugs`, baseURL: "/api", headers: { ...headers, ...options.headers }, ...options });
    return res.data;
}