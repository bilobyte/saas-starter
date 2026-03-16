"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminOrderHistoryResponse,
    AdminOrderListParams,
    AdminOrderListResponse,
    AdminOrderResponse,
    AdminOrderStatusUpdateInput,
    AdminPaymentMarkReceivedInput,
    AdminPaymentResponse,
} from "@starter/types";

export async function listOrders(params?: AdminOrderListParams) {
    return makeApiRequest<AdminOrderListResponse, string, unknown, AdminOrderListParams>({
        method: "GET",
        path: "/admin/orders",
        params,
    });
}

export async function getOrder(id: string) {
    return makeApiRequest<AdminOrderResponse>({
        method: "GET",
        path: `/admin/orders/${id}`,
    });
}

export async function getOrderHistory(id: string) {
    return makeApiRequest<AdminOrderHistoryResponse>({
        method: "GET",
        path: `/admin/orders/${id}/history`,
    });
}

export async function updateOrderStatus(id: string, input: AdminOrderStatusUpdateInput) {
    return makeApiRequest<AdminOrderResponse, string>({
        method: "PATCH",
        path: `/admin/orders/${id}/status`,
        data: input,
    });
}

export async function markPaymentReceived(id: string, input: AdminPaymentMarkReceivedInput) {
    return makeApiRequest<AdminPaymentResponse, string>({
        method: "PATCH",
        path: `/admin/orders/${id}/payment/received`,
        data: input,
    });
}
