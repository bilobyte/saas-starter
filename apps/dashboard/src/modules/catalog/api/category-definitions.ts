"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminCategoryDefinitionGetParams,
    AdminCategoryDefinitionListParams,
    AdminCategoryDefinitionListResponse,
    AdminCategoryDefinitionResponse,
    CategoryDefinitionCreateInput,
    CategoryDefinitionUpdateInput,
} from "@starter/types";

export async function listCategoryDefinitions(params?: AdminCategoryDefinitionListParams) {
    return makeApiRequest<
        AdminCategoryDefinitionListResponse,
        string,
        unknown,
        AdminCategoryDefinitionListParams
    >({
        method: "GET",
        path: "/admin/catalog/category-definitions",
        params,
    });
}

export async function getCategoryDefinition(id: string, params?: AdminCategoryDefinitionGetParams) {
    return makeApiRequest<
        AdminCategoryDefinitionResponse,
        string,
        unknown,
        AdminCategoryDefinitionGetParams
    >({
        method: "GET",
        path: `/admin/catalog/category-definitions/${id}`,
        params,
    });
}

export async function createCategoryDefinition(input: CategoryDefinitionCreateInput) {
    return makeApiRequest<AdminCategoryDefinitionResponse, string>({
        method: "POST",
        path: "/admin/catalog/category-definitions",
        data: input,
    });
}

export async function updateCategoryDefinition(id: string, input: CategoryDefinitionUpdateInput) {
    return makeApiRequest<AdminCategoryDefinitionResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/category-definitions/${id}`,
        data: input,
    });
}

export async function deleteCategoryDefinition(id: string) {
    return makeApiRequest<void>({
        method: "DELETE",
        path: `/admin/catalog/category-definitions/${id}`,
    });
}
