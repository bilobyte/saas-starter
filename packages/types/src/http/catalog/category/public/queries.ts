import type { CategoryGetParams } from "../common";

export interface PublicCategoryListParams {
    location_id: string;
    include?: CategoryGetParams["include"];
    order?: string;
}

export interface PublicCategoryGetParams extends CategoryGetParams {
    location_id: string;
}
