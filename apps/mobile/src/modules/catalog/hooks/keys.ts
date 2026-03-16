export const CATALOG_KEYS = {
    all: ["catalog"] as const,
    categories: (params?: Record<string, any>) => [...CATALOG_KEYS.all, "categories", params] as const,
    category: (id: string, params?: Record<string, any>) => [...CATALOG_KEYS.all, "category", id, params] as const,
    products: (params?: Record<string, any>) => [...CATALOG_KEYS.all, "products", params] as const,
    product: (id: string, params?: Record<string, any>) => [...CATALOG_KEYS.all, "product", id, params] as const,
    search: (query: string) => [...CATALOG_KEYS.all, "search", query] as const,
};
