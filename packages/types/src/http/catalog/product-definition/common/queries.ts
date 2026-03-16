import { ManagedBy } from "@/dtos/common";
import { GetParams, ListParams } from "@/http/common";

export type ProductDefinitionInclude = "*" | "category" | "variants" | "modifiers" | "tags";

export interface ProductDefinitionListParams extends ListParams<
    ProductDefinitionInclude,
    {
        product_id?: string;
        managed_by?: ManagedBy;
    }
> { }

export interface ProductDefinitionGetParams extends GetParams<ProductDefinitionInclude> { }
