import type { AdminBundle } from "./entities";

export interface AdminBundleResponse {
    bundle: AdminBundle;
}

export interface AdminBundleListResponse {
    bundles: AdminBundle[];
}
