"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminCategoryGetParams,
    AdminCategoryListParams,
    AdminCategoryListResponse,
    AdminCategoryResponse,
    CategoryCreateInput,
    CategoryUpdateInput,
} from "@starter/types";

export async function listCategories(params?: AdminCategoryListParams) {
    return makeApiRequest<AdminCategoryListResponse, string, unknown, AdminCategoryListParams>({
        method: "GET",
        path: "/admin/catalog/categories",
        params,
    });
}

export async function getCategory(id: string, params?: AdminCategoryGetParams) {
    return makeApiRequest<AdminCategoryResponse, string, unknown, AdminCategoryGetParams>({
        method: "GET",
        path: `/admin/catalog/categories/${id}`,
        params,
    });
}

export async function createCategory(input: CategoryCreateInput) {
    return makeApiRequest<AdminCategoryResponse, string>({
        method: "POST",
        path: "/admin/catalog/categories",
        data: input,
    });
}

export async function updateCategory(id: string, input: CategoryUpdateInput) {
    return makeApiRequest<AdminCategoryResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/categories/${id}`,
        data: input,
    });
}

export async function deleteCategory(id: string) {
    return makeApiRequest<void>({
        method: "DELETE",
        path: `/admin/catalog/categories/${id}`,
    });
}
