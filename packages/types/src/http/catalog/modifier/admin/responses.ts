import type { AdminModifier, AdminModifierOption } from "./entities";

export interface AdminModifierResponse {
    modifier: AdminModifier;
}

export interface AdminModifierListResponse {
    modifiers: AdminModifier[];
}

export interface AdminModifierOptionResponse {
    option: AdminModifierOption;
}
