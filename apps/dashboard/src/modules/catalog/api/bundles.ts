"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminBundleCreateInput,
    AdminBundleGetParams,
    AdminBundleListParams,
    AdminBundleListResponse,
    AdminBundleResponse,
    AdminBundleUpdateInput,
} from "@starter/types";

export async function listBundles(params?: AdminBundleListParams) {
    return makeApiRequest<AdminBundleListResponse, string, unknown, AdminBundleListParams>({
        method: "GET",
        path: "/admin/catalog/bundles",
        params,
    });
}

export async function getBundle(id: string, params?: AdminBundleGetParams) {
    return makeApiRequest<AdminBundleResponse, string, unknown, AdminBundleGetParams>({
        method: "GET",
        path: `/admin/catalog/bundles/${id}`,
        params,
    });
}

export async function createBundle(input: AdminBundleCreateInput) {
    return makeApiRequest<AdminBundleResponse>({
        method: "POST",
        path: "/admin/catalog/bundles",
        data: input,
    });
}

export async function updateBundle(id: string, input: AdminBundleUpdateInput) {
    return makeApiRequest<AdminBundleResponse>({
        method: "PATCH",
        path: `/admin/catalog/bundles/${id}`,
        data: input,
    });
}

export async function deleteBundle(id: string) {
    return makeApiRequest<void>({
        method: "DELETE",
        path: `/admin/catalog/bundles/${id}`,
    });
}
