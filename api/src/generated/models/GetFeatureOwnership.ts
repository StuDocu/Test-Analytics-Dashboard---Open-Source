import type { FeatureOwnership } from "./FeatureOwnership";
import type { ApiError } from "./ApiError";

 /**
 * @description List of feature-team mappings
*/
export type GetFeatureOwnership200 = FeatureOwnership[];
/**
 * @description Server error
*/
export type GetFeatureOwnership500 = ApiError;
/**
 * @description List of feature-team mappings
*/
export type GetFeatureOwnershipQueryResponse = FeatureOwnership[];
export type GetFeatureOwnershipQuery = {
    Response: GetFeatureOwnershipQueryResponse;
    Errors: GetFeatureOwnership500;
};