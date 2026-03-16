"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminModifierListParams,
    AdminModifierListResponse,
    AdminModifierOptionResponse,
    AdminModifierResponse,
    ModifierCreateInput,
    ModifierOptionCreateInput,
    ModifierOptionUpdateInput,
    ModifierUpdateInput,
} from "@starter/types";

export async function listModifiers(params?: AdminModifierListParams) {
    return makeApiRequest<AdminModifierListResponse, string, unknown, AdminModifierListParams>({
        method: "GET",
        path: "/admin/catalog/modifiers",
        params,
    });
}

export async function getModifier(id: string) {
    return makeApiRequest<AdminModifierResponse>({
        method: "GET",
        path: `/admin/catalog/modifiers/${id}`,
    });
}

export async function createModifier(input: ModifierCreateInput) {
    return makeApiRequest<AdminModifierResponse>({
        method: "POST",
        path: "/admin/catalog/modifiers",
        data: input,
    });
}

export async function updateModifier(id: string, input: ModifierUpdateInput) {
    return makeApiRequest<AdminModifierResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/modifiers/${id}`,
        data: input,
    });
}

export async function deleteModifier(id: string) {
    return makeApiRequest<void>({
        method: "DELETE",
        path: `/admin/catalog/modifiers/${id}`,
    });
}

export async function createModifierOption(modifierId: string, input: ModifierOptionCreateInput) {
    return makeApiRequest<AdminModifierOptionResponse, string>({
        method: "POST",
        path: `/admin/catalog/modifiers/${modifierId}/options`,
        data: input,
    });
}

export async function updateModifierOption(
    modifierId: string,
    optionId: string,
    input: ModifierOptionUpdateInput,
) {
    return makeApiRequest<AdminModifierOptionResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/modifiers/${modifierId}/options/${optionId}`,
        data: input,
    });
}

export async function deleteModifierOption(modifierId: string, optionId: string) {
    return makeApiRequest<void>({
        method: "DELETE",
        path: `/admin/catalog/modifiers/${modifierId}/options/${optionId}`,
    });
}
