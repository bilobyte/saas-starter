import { makeApiRequest } from "@/lib/api-client";
import {
    PublicProductGetParams,
    PublicProductListParams,
    PublicProductListResponse,
    PublicProductResponse,
    PublicMenuItemGetParams,
    PublicMenuItemListParams,
    PublicMenuItemListResponse,
    PublicMenuItemResponse,
} from "@starter/types";

export async function listProducts(params?: PublicProductListParams) {
    return makeApiRequest<PublicProductListResponse, string, unknown, PublicProductListParams>({
        method: "GET",
        path: "/catalog/products",
        params
    });
}

export async function getProduct(id: string, params?: PublicProductGetParams) {
    return makeApiRequest<PublicProductResponse, string, unknown, PublicProductGetParams>({
        method: "GET",
        path: `/catalog/products/${id}`,
        params
    });
}

/** @deprecated Use listProducts */
export async function listMenuItems(params?: PublicMenuItemListParams) {
    const response = await listProducts(params);
    if (!response.ok) return response;

    return {
        ok: true as const,
        data: {
            ...response.data,
            menu_items: response.data.products,
        },
    } satisfies { ok: true; data: PublicMenuItemListResponse };
}

/** @deprecated Use getProduct */
export async function getMenuItem(id: string, params?: PublicMenuItemGetParams) {
    const response = await getProduct(id, params);
    if (!response.ok) return response;

    return {
        ok: true as const,
        data: {
            menu_item: response.data.product,
        },
    } satisfies { ok: true; data: PublicMenuItemResponse };
}
