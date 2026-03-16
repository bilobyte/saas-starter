"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminProductGetParams,
    AdminProductListParams,
    AdminProductListResponse,
    AdminProductResponse,
    AdminProductVariantResponse,
    ProductCreateInput,
    ProductUpdateInput,
    ProductVariantCreateInput,
    ProductVariantUpdateInput,
} from "@starter/types";

export async function listProducts(params?: AdminProductListParams) {
    return makeApiRequest<AdminProductListResponse, string, unknown, AdminProductListParams>({
        method: "GET",
        path: "/admin/catalog/products",
        params,
    });
}

export async function getProduct(id: string, params?: AdminProductGetParams) {
    return makeApiRequest<AdminProductResponse, string, unknown, AdminProductGetParams>({
        method: "GET",
        path: `/admin/catalog/products/${id}`,
        params,
    });
}

export async function createProduct(input: ProductCreateInput) {
    return makeApiRequest<AdminProductResponse, string>({
        method: "POST",
        path: "/admin/catalog/products",
        data: input,
    });
}

export async function updateProduct(id: string, input: ProductUpdateInput) {
    return makeApiRequest<AdminProductResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/products/${id}`,
        data: input,
    });
}

export async function deleteProduct(id: string) {
    return makeApiRequest<void>({
        method: "DELETE",
        path: `/admin/catalog/products/${id}`,
    });
}

export async function createProductVariant(productId: string, input: ProductVariantCreateInput) {
    return makeApiRequest<AdminProductVariantResponse, string>({
        method: "POST",
        path: `/admin/catalog/products/${productId}/variants`,
        data: input,
    });
}

export async function updateProductVariant(
    productId: string,
    variantId: string,
    input: ProductVariantUpdateInput,
) {
    return makeApiRequest<AdminProductVariantResponse, string>({
        method: "PATCH",
        path: `/admin/catalog/products/${productId}/variants/${variantId}`,
        data: input,
    });
}

export async function deleteProductVariant(productId: string, variantId: string) {
    return makeApiRequest<void>({
        method: "DELETE",
        path: `/admin/catalog/products/${productId}/variants/${variantId}`,
    });
}

export async function createProductFromDefinition(input: {
    product_definition_id: string;
    status?: "draft" | "published";
}) {
    return makeApiRequest<AdminProductResponse, string>({
        method: "POST",
        path: "/admin/catalog/products/from-definition",
        data: input,
    });
}
