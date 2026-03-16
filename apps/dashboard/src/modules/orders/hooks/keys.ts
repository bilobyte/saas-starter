import type { AdminOrderListParams } from "@starter/types";

export const ORDER_KEYS = {
    all: ["orders"] as const,
    list: (params?: AdminOrderListParams) => [...ORDER_KEYS.all, "list", params] as const,
    detail: (id: string) => [...ORDER_KEYS.all, "detail", id] as const,
    history: (id: string) => [...ORDER_KEYS.all, "history", id] as const,
    checkoutSettings: (locationId?: string) => [...ORDER_KEYS.all, "checkout-settings", locationId] as const,
};
