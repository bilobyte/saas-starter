import { AdminCustomerListParams } from "@starter/types";

export const CUSTOMER_KEYS = {
    all: ["customers"] as const,
    list: (params?: AdminCustomerListParams) => [...CUSTOMER_KEYS.all, "list", params ?? {}] as const,
};
