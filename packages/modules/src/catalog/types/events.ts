export const CatalogEvents = {
    PRODUCT_CREATED: "catalog.product.created",
    PRODUCT_UPDATED: "catalog.product.updated",
    PRODUCT_DELETED: "catalog.product.deleted",

    CATEGORY_CREATED: "catalog.category.created",
    CATEGORY_UPDATED: "catalog.category.updated",
    CATEGORY_DELETED: "catalog.category.deleted",

    // Future events...
} as const;

export type CatalogEventKey = typeof CatalogEvents[keyof typeof CatalogEvents];
