import { useQuery } from "@tanstack/react-query";
import type {
    AdminCheckoutSettings,
    AdminOrder,
    AdminOrderListParams,
    AdminOrderListResponse,
    OrderStatusHistoryDto,
} from "@starter/types";
import {
    getCheckoutSettings,
    getOrder,
    getOrderHistory,
    listOrders,
} from "../api";
import { ORDER_KEYS } from "./keys";

export function useOrders(params?: AdminOrderListParams) {
    return useQuery({
        queryKey: ORDER_KEYS.list(params),
        queryFn: async (): Promise<AdminOrderListResponse> => {
            const { data, error } = await listOrders(params);
            if (error) throw new Error(error.message);
            return data;
        },
    });
}

export function useOrder(id?: string) {
    return useQuery({
        queryKey: ORDER_KEYS.detail(id ?? ""),
        queryFn: async (): Promise<AdminOrder> => {
            const { data, error } = await getOrder(id!);
            if (error) throw new Error(error.message);
            return data.order;
        },
        enabled: Boolean(id),
    });
}

export function useOrderHistory(id?: string) {
    return useQuery({
        queryKey: ORDER_KEYS.history(id ?? ""),
        queryFn: async (): Promise<OrderStatusHistoryDto[]> => {
            const { data, error } = await getOrderHistory(id!);
            if (error) throw new Error(error.message);
            return data.history;
        },
        enabled: Boolean(id),
    });
}

export function useCheckoutSettings(locationId?: string) {
    return useQuery({
        queryKey: ORDER_KEYS.checkoutSettings(locationId),
        queryFn: async (): Promise<AdminCheckoutSettings> => {
            const { data, error } = await getCheckoutSettings(locationId);
            if (error) throw new Error(error.message);
            return data.settings;
        },
        enabled: Boolean(locationId),
    });
}
