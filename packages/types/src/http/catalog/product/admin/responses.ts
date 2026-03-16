import type { PaginatedResponse } from "@/http/common/response";
import type { AdminProduct, AdminProductVariant } from "./entities";

export interface AdminProductResponse {
    product: AdminProduct;
}

export type AdminProductListResponse = PaginatedResponse<{
    products: AdminProduct[];
}>;

export interface AdminProductVariantResponse {
    variant: AdminProductVariant;
}
