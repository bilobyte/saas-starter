import {
    AdminBundleGetParams,
    AdminBundleListParams,
    AdminCategoryDefinitionGetParams,
    AdminCategoryDefinitionListParams,
    AdminCategoryGetParams,
    AdminCategoryListParams,
    AdminModifierDefinitionGetParams,
    AdminModifierDefinitionListParams,
    AdminModifierListParams,
    AdminProductGetParams,
    AdminProductListParams,
    AdminProductDefinitionGetParams,
    AdminProductDefinitionListParams,
} from "@starter/types";

export const CATALOG_KEYS = {
    all: ["catalog"] as const,
    productDefinitions: (params?: AdminProductDefinitionListParams) =>
        (params
            ? [...CATALOG_KEYS.all, "product-definitions", params]
            : [...CATALOG_KEYS.all, "product-definitions"]),
    productDefinition: (id: string, params?: AdminProductDefinitionGetParams) =>
        (params
            ? [...CATALOG_KEYS.all, "product-definitions", id, params]
            : [...CATALOG_KEYS.all, "product-definitions", id]),
    products: (params?: AdminProductListParams) =>
        (params
            ? [...CATALOG_KEYS.all, "products", params]
            : [...CATALOG_KEYS.all, "products"]),
    product: (id: string, params?: AdminProductGetParams) =>
        (params
            ? [...CATALOG_KEYS.all, "products", id, params]
            : [...CATALOG_KEYS.all, "products", id]),
    categoryDefinitions: (params?: AdminCategoryDefinitionListParams) =>
        [...CATALOG_KEYS.all, "category-definitions", params] as const,
    categoryDefinition: (id: string, params?: AdminCategoryDefinitionGetParams) =>
        [...CATALOG_KEYS.all, "category-definitions", id, params] as const,
    categories: (params?: AdminCategoryListParams) =>
        [...CATALOG_KEYS.all, "categories", params] as const,
    category: (id: string, params?: AdminCategoryGetParams) =>
        [...CATALOG_KEYS.all, "categories", id, params] as const,
    modifierDefinitions: (params?: AdminModifierDefinitionListParams) =>
        [...CATALOG_KEYS.all, "modifier-definitions", params] as const,
    modifierDefinition: (id: string, params?: AdminModifierDefinitionGetParams) =>
        [...CATALOG_KEYS.all, "modifier-definitions", id, params] as const,
    modifiers: (params?: AdminModifierListParams) =>
        [...CATALOG_KEYS.all, "modifiers", params] as const,
    modifier: (id: string) => [...CATALOG_KEYS.all, "modifiers", id] as const,
    bundles: (params?: AdminBundleListParams) =>
        [...CATALOG_KEYS.all, "bundles", params] as const,
    bundle: (id: string, params?: AdminBundleGetParams) =>
        [...CATALOG_KEYS.all, "bundles", id, params] as const,
    tags: () => ["catalog", "tags"] as const,
    tag: (id: string) => ["catalog", "tags", id] as const,
};
