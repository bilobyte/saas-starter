import type { PaginatedResponse } from "@/http/common/response";
import type { PublicProduct } from "./entities";

export interface PublicProductResponse {
    product: PublicProduct;
}

export type PublicProductListResponse = PaginatedResponse<{
    products: PublicProduct[];
}>;
