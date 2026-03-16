import { ManagedBy } from "@/dtos/common";
import { GetParams, ListParams } from "@/http/common";

export type CategoryInclude = "*" | "products";

export interface CategoryListParams extends ListParams<
    CategoryInclude,
    {
        managed_by?: ManagedBy;
    }
> {
    location_id: string;
}

export interface CategoryGetParams extends GetParams<CategoryInclude> { }