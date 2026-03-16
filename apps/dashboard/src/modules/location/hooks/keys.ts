export const LOCATION_KEYS = {
    all: ["locations"] as const,
    list: () => [...LOCATION_KEYS.all, "list"] as const,
    detail: (id: string) => [...LOCATION_KEYS.all, "detail", id] as const,
};
