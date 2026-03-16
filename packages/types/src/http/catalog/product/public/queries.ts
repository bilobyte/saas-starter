import type { ProductGetParams, ProductListParams } from "../common";

export interface PublicProductListParams extends ProductListParams {
    location_id: string;
}
export interface PublicProductGetParams extends ProductGetParams {
    location_id: string;
}
