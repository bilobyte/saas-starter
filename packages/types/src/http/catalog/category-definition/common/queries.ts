import type { ManagedBy } from "@/dtos/common";
import type { GetParams, ListParams } from "@/http/common";

export type CategoryDefinitionInclude = "*" | "product_definitions" | "location";

export interface CategoryDefinitionListParams extends ListParams<
    CategoryDefinitionInclude,
    {
        category_definition_id?: string;
        managed_by?: ManagedBy;
    }
> { }

export interface CategoryDefinitionGetParams extends GetParams<CategoryDefinitionInclude> { }
