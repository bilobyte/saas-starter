import type { PaginatedResponse } from "@/http/common/response";
import type { AdminCategoryDefinition } from "./entities";

export interface AdminCategoryDefinitionResponse {
    category_definition: AdminCategoryDefinition;
}

export type AdminCategoryDefinitionListResponse = PaginatedResponse<{
    category_definitions: AdminCategoryDefinition[];
}>;
