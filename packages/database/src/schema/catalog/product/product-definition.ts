import {
    uuid,
    text,
    boolean,
    index,
    uniqueIndex,
    check,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { catalogSchema } from "../_schema";
import { categoryDefinitionsTable } from "../category/category-definition";
import { timestampColumns } from "../../../common/timestamp-columns";
import { locationsTable } from "../../org";
import { pricesTable } from "../price";
import { managedByColumn } from "@/common/managed-by-column";
import { productsTable, variantsTable } from "./product";
import { productDefinitionModifierLinksTable, productDefinitionTagLinksTable } from "./product-definition-links";

// ============================================================
// PRODUCT DEFINITION
// ============================================================

export const productDefinitionsTable = catalogSchema.table("product_definitions", {
    id: uuid("id").primaryKey().defaultRandom(),

    identity: text("identity")
        .notNull()
        .default(
            sql`upper('PRD-' || substring(replace(gen_random_uuid()::text, '-', '') from 1 for 12))`,
        ), // TODO

    managed_by: managedByColumn(),

    owner_location_id: uuid("owner_location_id").references(() => locationsTable.id, {
        onUpdate: "cascade",
        onDelete: "restrict",
    }),

    category_definition_id: uuid("category_definition_id")
        .notNull()
        .references(() => categoryDefinitionsTable.id, {
            onUpdate: "cascade",
            onDelete: "restrict",
        }),

    title: text("title").notNull(),
    description: text("description"),
    image_url: text("image_url"),

    ...timestampColumns(),
},
    (t) => [
        index("product_definition_identity_idx").on(t.identity),

        index("product_definition_location_only_idx")
            .on(t.owner_location_id)
            .where(sql`managed_by = 'location'`),

        index("product_definition_category_definition_idx").on(t.category_definition_id),

        index("product_definition_org_only_idx").on(t.managed_by).where(sql`managed_by = 'organization'`),

        check("product_definitions_managed_by_owner_location_id_check",
            sql`
                (managed_by = 'organization' AND owner_location_id IS NULL)
                  OR
                (managed_by = 'location' AND owner_location_id IS NOT NULL)
            `,
        ),
    ],
);

export const variantDefinitionsTable = catalogSchema.table("variant_definitions", {
    id: uuid("id").primaryKey().defaultRandom(),

    product_definition_id: uuid("product_definition_id")
        .notNull()
        .references(() => productDefinitionsTable.id, {
            onUpdate: "cascade",
            onDelete: "cascade",
        }),

    title: text("title").notNull(),
    is_default: boolean("is_default").notNull().default(false),

    price_id: uuid("price_id")
        .notNull()
        .references(() => pricesTable.id, {
            onUpdate: "cascade",
            onDelete: "restrict",
        }),

    is_active: boolean("is_active").notNull().default(true),

    ...timestampColumns(),
},
    (t) => [
        uniqueIndex("variant_definition_unique_title_per_product_definition").on(t.product_definition_id, t.title),
        index("variant_definition_product_definition_available_idx").on(t.product_definition_id, t.is_active),
        uniqueIndex("variant_definition_one_default_per_product_definition").on(t.product_definition_id)
            .where(sql`is_default`),
        check(
            "variant_definitions_default_must_be_active_check",
            sql`(NOT ${t.is_default}) OR ${t.is_active}`,
        ),
    ],
);

// ============================================================
// RELATIONS
// ============================================================

export const productDefinitionsRelations = relations(productDefinitionsTable, ({ one, many }) => ({
    categoryDefinition: one(categoryDefinitionsTable, {
        fields: [productDefinitionsTable.category_definition_id],
        references: [categoryDefinitionsTable.id],
    }),
    variants: many(variantDefinitionsTable),
    tag_links: many(productDefinitionTagLinksTable),
    modifier_links: many(productDefinitionModifierLinksTable),

    // owner location for location-managed definitions
    location: one(locationsTable, {
        fields: [productDefinitionsTable.owner_location_id],
        references: [locationsTable.id],
    }),

    products: many(productsTable),
}));

export const variantDefinitionsRelations = relations(variantDefinitionsTable, ({ one, many }) => ({
    productDefinition: one(productDefinitionsTable, {
        fields: [variantDefinitionsTable.product_definition_id],
        references: [productDefinitionsTable.id],
    }),

    price: one(pricesTable, {
        fields: [variantDefinitionsTable.price_id],
        references: [pricesTable.id],
    }),

    variants: many(variantsTable),
}));
