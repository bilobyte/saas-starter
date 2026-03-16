import { makeApiRequest } from "@/lib/api-client";
import {
    PublicOrderCreateInput,
    PublicOrderHistoryResponse,
    PublicOrderListParams,
    PublicOrderListResponse,
    PublicOrderResponse,
} from "@starter/types";

const LOCATION_HEADER_KEY = "x-location-id";

function buildLocationHeaders(locationId?: string): Record<string, string> | undefined {
    if (!locationId) return undefined;
    return { [LOCATION_HEADER_KEY]: locationId };
}

export async function createOrder(input: PublicOrderCreateInput, locationId?: string) {
    return makeApiRequest<PublicOrderResponse, string, PublicOrderCreateInput>({
        method: "POST",
        path: "/public/orders",
        data: input,
        headers: buildLocationHeaders(locationId),
    });
}

export async function listOrders(params?: PublicOrderListParams, locationId?: string) {
    return makeApiRequest<PublicOrderListResponse, string, unknown, PublicOrderListParams>({
        method: "GET",
        path: "/public/orders",
        params,
        headers: buildLocationHeaders(locationId),
    });
}

export async function getOrder(id: string, locationId?: string) {
    return makeApiRequest<PublicOrderResponse>({
        method: "GET",
        path: `/public/orders/${id}`,
        headers: buildLocationHeaders(locationId),
    });
}

export async function listOrderHistory(id: string, locationId?: string) {
    return makeApiRequest<PublicOrderHistoryResponse>({
        method: "GET",
        path: `/public/orders/${id}/history`,
        headers: buildLocationHeaders(locationId),
    });
}
