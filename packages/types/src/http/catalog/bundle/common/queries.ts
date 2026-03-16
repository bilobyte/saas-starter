import { ManagedBy } from "@/dtos/common";
import { GetParams, ListParams } from "@/http/common";

export type BundleInclude = "*" | "components";

export interface BundleListParams extends ListParams<BundleInclude> {
    location_id?: string;
    managed_by?: ManagedBy;
}

export interface BundleGetParams extends GetParams<BundleInclude> { }
