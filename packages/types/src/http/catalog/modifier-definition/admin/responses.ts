import type { PaginatedResponse } from "@/http/common/response";
import type {
    AdminModifierDefinition,
    AdminModifierOptionDefinition,
} from "./entities";

export interface AdminModifierDefinitionResponse {
    modifier_definition: AdminModifierDefinition;
}

export type AdminModifierDefinitionListResponse = PaginatedResponse<{
    modifier_definitions: AdminModifierDefinition[];
}>;

export interface AdminModifierOptionDefinitionResponse {
    option_definition: AdminModifierOptionDefinition;
}

export interface AdminModifierOptionDefinitionListResponse {
    option_definitions: AdminModifierOptionDefinition[];
}
