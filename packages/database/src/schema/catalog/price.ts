import { uuid, boolean, text, integer, timestamp, check, primaryKey } from "drizzle-orm/pg-core";
import { catalogSchema } from "./_schema";
import { priceColumn } from "@/common/price-column";
import { timestampColumns } from "@/common/timestamp-columns";
import { index } from "drizzle-orm/pg-core";
import { locationsTable } from "../org";
import { sql } from "drizzle-orm";
import { productDefinitionsTable, variantDefinitionsTable } from "./product/product-definition";
import { managedByColumn } from "@/common/managed-by-column";

/** prices are linked by link tables */

export const pricesTable = catalogSchema.table("prices", {
    id: uuid("id").primaryKey().defaultRandom(),

    amount: priceColumn("amount"),

    managed_by: managedByColumn(),

    // only set when managed_by = 'location'
    location_id: uuid("location_id").references(() => locationsTable.id, {
        onUpdate: "cascade",
        onDelete: "restrict",
    }), // i am questioning if this is needed?

    ...timestampColumns(),
},
    (t) => [
        index("prices_managed_by_idx").on(t.managed_by),

        index("prices_location_only_idx")
            .on(t.location_id)
            .where(sql`managed_by = 'location'`),


        check(
            "adjustments_managed_by_location_requires_location_id",
            sql`
                  (managed_by = 'organization')
                  OR
                  (managed_by = 'location' AND location_id IS NOT NULL)
                `,
        ),
    ],
);


export const priceAdjustmentsTable = catalogSchema.table("price_adjustments", {
    id: uuid("id").primaryKey().defaultRandom(),

    managed_by: managedByColumn(),

    location_id: uuid("location_id").references(() => locationsTable.id, {
        onUpdate: "cascade",
        onDelete: "cascade",
    }),

    starts_at: timestamp("starts_at", { withTimezone: true }).notNull(),
    ends_at: timestamp("ends_at", { withTimezone: true }),

    kind: text("kind", { enum: ["percent_off", "amount_off", "set_price"] }).notNull(),

    // amount means:
    // - amount_off: discount amount
    // - set_price: resulting fixed price
    // (NULL for percent_off)
    amount: priceColumn("amount"),

    // basis points: 10000 = 100%
    percent_bps: integer("percent_bps"),

    priority: integer("priority").notNull().default(0),
    is_active: boolean("is_active").notNull().default(true),

    ...timestampColumns(),
},
    (t) => [
        index("price_adjustments_location_idx")
            .on(t.location_id)
            .where(sql`managed_by = 'location'`),

        index("price_adjustments_active_window_idx").on(
            t.is_active,
            t.starts_at,
            t.ends_at,
        ),

        // managed_by/location consistency
        check(
            "price_adjustments_managed_by_location_id_check",
            sql`
          (managed_by = 'organization' AND location_id IS NULL)
          OR
          (managed_by = 'location' AND location_id IS NOT NULL)
        `,
        ),

        // time window sanity
        check(
            "price_adjustments_window_check",
            sql`ends_at IS NULL OR ends_at > starts_at`,
        ),

        // kind payload sanity (exactly one of amount/percent is used)
        check(
            "price_adjustments_kind_payload_check",
            sql`
          (
            kind = 'percent_off'
            AND percent_bps IS NOT NULL
            AND amount IS NULL
          )
          OR
          (
            kind IN ('amount_off', 'set_price')
            AND amount IS NOT NULL
            AND percent_bps IS NULL
          )
        `,
        ),

        // percent range sanity (0 excluded, >100% excluded)
        check(
            "price_adjustments_percent_range_check",
            sql`percent_bps IS NULL OR (percent_bps > 0 AND percent_bps <= 10000)`,
        ),
    ],
);

// ============================================================
// PRODUCT PRICE ADJUSTMENT LINK
// ============================================================

/** If applied all variants of the product are affected by the same price adjustment */
export const productDefinitionPriceAdjustmentLinksTable = catalogSchema.table("product_price_adjustment_links", {
    product_definition_id: uuid("product_id")
        .notNull()
        .references(() => productDefinitionsTable.id, { onUpdate: "cascade", onDelete: "cascade" }),

    price_adjustment_id: uuid("price_adjustment_id")
        .notNull()
        .references(() => priceAdjustmentsTable.id, { onUpdate: "cascade", onDelete: "cascade" }),

    ...timestampColumns(),
},
    (t) => [primaryKey({ columns: [t.product_definition_id, t.price_adjustment_id] })],
);

/** If applied only the variant is affected by the price adjustment */
export const variantDefinitionPriceAdjustmentLinksTable = catalogSchema.table("product_variant_price_adjustment_links", {
    variant_definition_id: uuid("product_variant_id")
        .notNull()
        .references(() => variantDefinitionsTable.id, { onUpdate: "cascade", onDelete: "cascade" }),

    price_adjustment_id: uuid("price_adjustment_id")
        .notNull()
        .references(() => priceAdjustmentsTable.id, { onUpdate: "cascade", onDelete: "cascade" }),

    ...timestampColumns(),
},
    (t) => [primaryKey({ columns: [t.variant_definition_id, t.price_adjustment_id] })],
);

// todo: add bundle price adjustment links
