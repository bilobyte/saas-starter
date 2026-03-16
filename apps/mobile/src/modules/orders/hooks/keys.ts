export const ORDER_KEYS = {
    all: ["orders"] as const,
    list: (locationId?: string) => [...ORDER_KEYS.all, "list", locationId] as const,
    detail: (id: string, locationId?: string) => [...ORDER_KEYS.all, "detail", id, locationId] as const,
    history: (id: string, locationId?: string) => [...ORDER_KEYS.all, "history", id, locationId] as const,
};
