"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminProductDefinitionGetParams,
    AdminProductDefinitionListParams,
    AdminProductDefinitionListResponse,
    AdminProductDefinitionResponse,
    AdminProductVariantDefinitionResponse,
    ProductDefinitionCreateInput,
    ProductDefinitionSyncModifiersInput,
    ProductDefinitionSyncTagsInput,
    ProductDefinitionUpdateInput,
    ProductVariantDefinitionCreateInput,
    ProductVariantDefinitionUpdateInput,
} from "@starter/types";

export async function listProductDefinitions(params?: AdminProductDefinitionListParams) {
    return makeApiRequest<
        AdminProductDefinitionListResponse,
        string,
        unknown,
        AdminProductDefinitionListParams
    >({
        method: "GET",
        path: "/admin/catalog/product-definitions",
        params,
    });
}

export async function getProductDefinition(id: string, params?: AdminProductDefinitionGetParams) {
    return makeApiRequest<
        AdminProductDefinitionResponse,
        string,
        unknown,
        AdminProductDefinitionGetParams
    >({
        method: "GET",
        path: `/admin/catalog/product-definitions/${id}`,
        params,
    });
}

export async function createProductDefinition(input: ProductDefinitionCreateInput) {
    return makeApiRequest<AdminProductDefinitionResponse, string>({
        method: "POST",
        path: "/admin/catalog/product-definitions",
        data: input,
    });
}

export async function updateProductDefinition(id: string, input: ProductDefinitionUpdateInput) {
    return makeApiRequest<AdminProductDefinitionResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/product-definitions/${id}`,
        data: input,
    });
}

export async function deleteProductDefinition(id: string) {
    return makeApiRequest<void>({
        method: "DELETE",
        path: `/admin/catalog/product-definitions/${id}`,
    });
}

export async function syncProductDefinitionTags(
    id: string,
    input: ProductDefinitionSyncTagsInput,
) {
    return makeApiRequest<AdminProductDefinitionResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/product-definitions/${id}/tags`,
        data: input,
    });
}

export async function syncProductDefinitionModifiers(
    id: string,
    input: ProductDefinitionSyncModifiersInput,
) {
    return makeApiRequest<AdminProductDefinitionResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/product-definitions/${id}/modifiers`,
        data: input,
    });
}

export async function createProductVariantDefinition(
    productDefinitionId: string,
    input: ProductVariantDefinitionCreateInput,
) {
    return makeApiRequest<AdminProductVariantDefinitionResponse, string>({
        method: "POST",
        path: `/admin/catalog/product-definitions/${productDefinitionId}/variant-definitions`,
        data: input,
    });
}

export async function updateProductVariantDefinition(
    productDefinitionId: string,
    variantDefinitionId: string,
    input: ProductVariantDefinitionUpdateInput,
) {
    return makeApiRequest<AdminProductVariantDefinitionResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/product-definitions/${productDefinitionId}/variant-definitions/${variantDefinitionId}`,
        data: input,
    });
}

export async function deleteProductVariantDefinition(
    productDefinitionId: string,
    variantDefinitionId: string,
) {
    return makeApiRequest<void>({
        method: "DELETE",
        path: `/admin/catalog/product-definitions/${productDefinitionId}/variant-definitions/${variantDefinitionId}`,
    });
}
