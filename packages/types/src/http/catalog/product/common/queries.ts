import { ProductStatus } from "@/dtos/catalog/product/product";
import { GetParams, ListParams } from "@/http/common";

export type ProductInclude =
    "*"
    | "category"
    | "location"
    | "variants"
    | "modifiers"
    | "tags";

export interface ProductListParams extends ListParams<ProductInclude> {
    category_id?: string;
    location_id?: string;
    tag_key?: string;
    identity?: string;
    status?: ProductStatus;
}

export interface ProductGetParams extends GetParams<ProductInclude> { }
