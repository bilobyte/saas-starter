import type { PaginatedResponse } from "@/http/common/response";
import type { AdminProductDefinition, AdminProductVariantDefinition } from "./entities";

export interface AdminProductDefinitionResponse {
    product_definition: AdminProductDefinition;
}

export type AdminProductDefinitionListResponse = PaginatedResponse<{
    product_definitions: AdminProductDefinition[];
}>;

export interface AdminProductVariantDefinitionResponse {
    variant_definition: AdminProductVariantDefinition;
}

export interface AdminProductVariantDefinitionListResponse {
    variant_definitions: AdminProductVariantDefinition[];
}
