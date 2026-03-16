"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminModifierDefinitionGetParams,
    AdminModifierDefinitionListParams,
    AdminModifierDefinitionListResponse,
    AdminModifierDefinitionResponse,
    AdminModifierOptionDefinitionResponse,
    ModifierDefinitionCreateInput,
    ModifierDefinitionUpdateInput,
    ModifierOptionDefinitionCreateInput,
    ModifierOptionDefinitionUpdateInput,
} from "@starter/types";

export async function listModifierDefinitions(params?: AdminModifierDefinitionListParams) {
    return makeApiRequest<
        AdminModifierDefinitionListResponse,
        string,
        unknown,
        AdminModifierDefinitionListParams
    >({
        method: "GET",
        path: "/admin/catalog/modifier-definitions",
        params,
    });
}

export async function getModifierDefinition(id: string, params?: AdminModifierDefinitionGetParams) {
    return makeApiRequest<
        AdminModifierDefinitionResponse,
        string,
        unknown,
        AdminModifierDefinitionGetParams
    >({
        method: "GET",
        path: `/admin/catalog/modifier-definitions/${id}`,
        params,
    });
}

export async function createModifierDefinition(input: ModifierDefinitionCreateInput) {
    return makeApiRequest<AdminModifierDefinitionResponse, string>({
        method: "POST",
        path: "/admin/catalog/modifier-definitions",
        data: input,
    });
}

export async function updateModifierDefinition(id: string, input: ModifierDefinitionUpdateInput) {
    return makeApiRequest<AdminModifierDefinitionResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/modifier-definitions/${id}`,
        data: input,
    });
}

export async function deleteModifierDefinition(id: string) {
    return makeApiRequest<void>({
        method: "DELETE",
        path: `/admin/catalog/modifier-definitions/${id}`,
    });
}

export async function createModifierOptionDefinition(
    modifierDefinitionId: string,
    input: ModifierOptionDefinitionCreateInput,
) {
    return makeApiRequest<AdminModifierOptionDefinitionResponse, string>({
        method: "POST",
        path: `/admin/catalog/modifier-definitions/${modifierDefinitionId}/option-definitions`,
        data: input,
    });
}

export async function updateModifierOptionDefinition(
    modifierDefinitionId: string,
    optionDefinitionId: string,
    input: ModifierOptionDefinitionUpdateInput,
) {
    return makeApiRequest<AdminModifierOptionDefinitionResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/modifier-definitions/${modifierDefinitionId}/option-definitions/${optionDefinitionId}`,
        data: input,
    });
}

export async function deleteModifierOptionDefinition(
    modifierDefinitionId: string,
    optionDefinitionId: string,
) {
    return makeApiRequest<AdminModifierDefinitionResponse, string>({
        method: "DELETE",
        path: `/admin/catalog/modifier-definitions/${modifierDefinitionId}/option-definitions/${optionDefinitionId}`,
    });
}
