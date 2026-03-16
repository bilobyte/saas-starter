import { relations, sql } from "drizzle-orm";
import {
    boolean,
    check,
    index,
    integer,
    text,
    timestamp,
    uniqueIndex,
    uuid,
} from "drizzle-orm/pg-core";
import { timestampColumns } from "../../common/timestamp-columns";
import { priceColumn } from "@/common/price-column";
import { locationsTable } from "../org";
import { userProfileTable } from "../public/user-profile";
import {
    modifiersTable,
    modifierOptionsTable,
    productsTable,
    variantsTable,
} from "../catalog";
import { orderingSchema } from "./_schema";

const orderStatusEnum = [
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "on_the_way",
    "delivered",
    "cancelled",
] as const;

const orderTypeEnum = ["pickup", "delivery"] as const;
const paymentMethodEnum = ["cash"] as const;
const paymentStatusEnum = ["pending", "received", "failed", "cancelled"] as const;

// ============================================================
// ORDER
// ============================================================

export const customerOrdersTable = orderingSchema.table(
    "customer_order",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        order_number: text("order_number").notNull(),
        location_id: uuid("location_id")
            .notNull()
            .references(() => locationsTable.id, { onUpdate: "cascade", onDelete: "restrict" }),
        customer_id: uuid("customer_id").references(() => userProfileTable.user_id, {
            onUpdate: "cascade",
            onDelete: "set null",
        }),
        status: text("status", { enum: orderStatusEnum }).notNull().default("pending"),
        order_type: text("order_type", { enum: orderTypeEnum }).notNull(),
        customer_name: text("customer_name").notNull(),
        customer_phone: text("customer_phone").notNull(),

        delivery_street: text("delivery_street"),
        delivery_city: text("delivery_city"),
        delivery_postal_code: text("delivery_postal_code"),
        delivery_country_code: text("delivery_country_code"),
        delivery_instructions: text("delivery_instructions"),

        subtotal: priceColumn("subtotal"),
        delivery_fee: priceColumn("delivery_fee"),
        discount_amount: priceColumn("discount_amount"),
        tax_amount: priceColumn("tax_amount"),
        total: priceColumn("total"),

        payment_status: text("payment_status", { enum: paymentStatusEnum })
            .notNull()
            .default("pending"),
        notes: text("notes"),
        ...timestampColumns(),
    },
    (table) => [
        uniqueIndex("customer_order_order_number_unique").on(table.order_number),
        index("customer_order_location_status_idx").on(table.location_id, table.status),
        index("customer_order_created_at_idx").on(table.created_at),
        check(
            "customer_order_non_negative_amounts",
            sql`${table.subtotal} >= 0 AND ${table.delivery_fee} >= 0 AND ${table.discount_amount} >= 0 AND ${table.tax_amount} >= 0 AND ${table.total} >= 0`
        ),
    ]
);

// ============================================================
// ORDER ITEM
// ============================================================

export const orderItemsTable = orderingSchema.table(
    "order_item",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        order_id: uuid("order_id")
            .notNull()
            .references(() => customerOrdersTable.id, { onUpdate: "cascade", onDelete: "cascade" }),
        product_id: uuid("product_id").references(() => productsTable.id, {
            onUpdate: "cascade",
            onDelete: "set null",
        }),
        product_variant_id: uuid("product_variant_id").references(() => variantsTable.id, {
            onUpdate: "cascade",
            onDelete: "set null",
        }),
        product_title: text("product_title").notNull(),
        variant_title: text("variant_title"),
        quantity: integer("quantity").notNull().default(1),
        unit_price: priceColumn("unit_price"),
        total_price: priceColumn("total_price"),
        special_instructions: text("special_instructions"),
        ...timestampColumns(),
    },
    (table) => [
        index("order_item_order_idx").on(table.order_id),
        check("order_item_positive_quantity", sql`${table.quantity} > 0`),
        check(
            "order_item_non_negative_amounts",
            sql`${table.unit_price} >= 0 AND ${table.total_price} >= 0`
        ),
    ]
);

// ============================================================
// ORDER ITEM MODIFIER
// ============================================================

export const orderItemModifiersTable = orderingSchema.table(
    "order_item_modifier",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        order_item_id: uuid("order_item_id")
            .notNull()
            .references(() => orderItemsTable.id, { onUpdate: "cascade", onDelete: "cascade" }),
        modifier_group_id: uuid("modifier_group_id").references(() => modifiersTable.id, {
            onUpdate: "cascade",
            onDelete: "set null",
        }),
        modifier_group_name: text("modifier_group_name").notNull(),
        modifier_option_id: uuid("modifier_option_id").references(() => modifierOptionsTable.id, {
            onUpdate: "cascade",
            onDelete: "set null",
        }),
        modifier_option_name: text("modifier_option_name").notNull(),
        price_delta: priceColumn("price_delta"),
        ...timestampColumns(),
    },
    (table) => [
        index("order_item_modifier_item_idx").on(table.order_item_id),
    ]
);

// ============================================================
// ORDER STATUS HISTORY
// ============================================================

export const orderStatusHistoryTable = orderingSchema.table(
    "order_status_history",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        order_id: uuid("order_id")
            .notNull()
            .references(() => customerOrdersTable.id, { onUpdate: "cascade", onDelete: "cascade" }),
        from_status: text("from_status", { enum: orderStatusEnum }),
        to_status: text("to_status", { enum: orderStatusEnum }).notNull(),
        changed_by_user_id: uuid("changed_by_user_id").references(() => userProfileTable.user_id, {
            onUpdate: "cascade",
            onDelete: "set null",
        }),
        reason: text("reason"),
        created_at: timestamp("created_at").defaultNow().notNull(),
    },
    (table) => [
        index("order_status_history_order_created_idx").on(table.order_id, table.created_at),
        check(
            "order_status_history_change_check",
            sql`${table.from_status} IS NULL OR ${table.from_status} <> ${table.to_status}`
        ),
    ]
);

// ============================================================
// PAYMENT
// ============================================================

export const paymentsTable = orderingSchema.table(
    "payment",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        order_id: uuid("order_id")
            .notNull()
            .references(() => customerOrdersTable.id, { onUpdate: "cascade", onDelete: "cascade" }),
        method: text("method", { enum: paymentMethodEnum }).notNull().default("cash"),
        status: text("status", { enum: paymentStatusEnum }).notNull().default("pending"),
        amount: priceColumn("amount"),
        currency_code: text("currency_code").notNull().default("EUR"),
        received_by_user_id: uuid("received_by_user_id").references(() => userProfileTable.user_id, {
            onUpdate: "cascade",
            onDelete: "set null",
        }),
        received_at: timestamp("received_at"),
        failure_reason: text("failure_reason"),
        ...timestampColumns(),
    },
    (table) => [
        uniqueIndex("payment_order_unique").on(table.order_id),
        index("payment_status_idx").on(table.status),
        check("payment_non_negative_amount", sql`${table.amount} >= 0`),
    ]
);

// ============================================================
// FULFILLMENT
// ============================================================

export const fulfillmentsTable = orderingSchema.table(
    "fulfillment",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        order_id: uuid("order_id")
            .notNull()
            .references(() => customerOrdersTable.id, { onUpdate: "cascade", onDelete: "cascade" }),
        order_type: text("order_type", { enum: orderTypeEnum }).notNull(),
        current_status: text("current_status", { enum: orderStatusEnum })
            .notNull()
            .default("pending"),
        estimated_ready_at: timestamp("estimated_ready_at"),
        estimated_delivery_at: timestamp("estimated_delivery_at"),
        ...timestampColumns(),
    },
    (table) => [
        uniqueIndex("fulfillment_order_unique").on(table.order_id),
        index("fulfillment_status_idx").on(table.current_status),
    ]
);

// ============================================================
// CHECKOUT SETTINGS
// ============================================================

export const checkoutSettingsTable = orderingSchema.table(
    "checkout_settings",
    {
        id: uuid("id").primaryKey().defaultRandom(),
        location_id: uuid("location_id")
            .notNull()
            .references(() => locationsTable.id, { onUpdate: "cascade", onDelete: "cascade" }),
        currency_code: text("currency_code").notNull().default("EUR"),
        tax_rate_bps: integer("tax_rate_bps").notNull().default(700),
        service_fee: priceColumn("service_fee"),
        delivery_base_fee: priceColumn("delivery_base_fee"),
        delivery_free_threshold: priceColumn("delivery_free_threshold"),
        min_order_amount: priceColumn("min_order_amount"),
        is_delivery_enabled: boolean("is_delivery_enabled").notNull().default(true),
        is_pickup_enabled: boolean("is_pickup_enabled").notNull().default(true),
        ...timestampColumns(),
    },
    (table) => [
        uniqueIndex("checkout_settings_location_unique").on(table.location_id),
        check(
            "checkout_settings_non_negative_amounts",
            sql`${table.service_fee} >= 0 AND ${table.delivery_base_fee} >= 0 AND ${table.delivery_free_threshold} >= 0 AND ${table.min_order_amount} >= 0`
        ),
        check("checkout_settings_tax_rate_bps_range", sql`${table.tax_rate_bps} >= 0 AND ${table.tax_rate_bps} <= 10000`),
    ]
);

// ============================================================
// RELATIONS
// ============================================================

export const customerOrdersRelations = relations(customerOrdersTable, ({ one, many }) => ({
    location: one(locationsTable, {
        fields: [customerOrdersTable.location_id],
        references: [locationsTable.id],
    }),
    customer: one(userProfileTable, {
        fields: [customerOrdersTable.customer_id],
        references: [userProfileTable.user_id],
    }),
    items: many(orderItemsTable),
    statusHistory: many(orderStatusHistoryTable),
    payments: many(paymentsTable),
    fulfillments: many(fulfillmentsTable),
}));

export const orderItemsRelations = relations(orderItemsTable, ({ one, many }) => ({
    order: one(customerOrdersTable, {
        fields: [orderItemsTable.order_id],
        references: [customerOrdersTable.id],
    }),
    product: one(productsTable, {
        fields: [orderItemsTable.product_id],
        references: [productsTable.id],
    }),
    productVariant: one(variantsTable, {
        fields: [orderItemsTable.product_variant_id],
        references: [variantsTable.id],
    }),
    modifiers: many(orderItemModifiersTable),
}));

export const orderItemModifiersRelations = relations(orderItemModifiersTable, ({ one }) => ({
    orderItem: one(orderItemsTable, {
        fields: [orderItemModifiersTable.order_item_id],
        references: [orderItemsTable.id],
    }),
    modifierGroup: one(modifiersTable, {
        fields: [orderItemModifiersTable.modifier_group_id],
        references: [modifiersTable.id],
    }),
    modifierOption: one(modifierOptionsTable, {
        fields: [orderItemModifiersTable.modifier_option_id],
        references: [modifierOptionsTable.id],
    }),
}));

export const orderStatusHistoryRelations = relations(orderStatusHistoryTable, ({ one }) => ({
    order: one(customerOrdersTable, {
        fields: [orderStatusHistoryTable.order_id],
        references: [customerOrdersTable.id],
    }),
    changedBy: one(userProfileTable, {
        fields: [orderStatusHistoryTable.changed_by_user_id],
        references: [userProfileTable.user_id],
    }),
}));

export const paymentsRelations = relations(paymentsTable, ({ one }) => ({
    order: one(customerOrdersTable, {
        fields: [paymentsTable.order_id],
        references: [customerOrdersTable.id],
    }),
    receivedBy: one(userProfileTable, {
        fields: [paymentsTable.received_by_user_id],
        references: [userProfileTable.user_id],
    }),
}));

export const fulfillmentsRelations = relations(fulfillmentsTable, ({ one }) => ({
    order: one(customerOrdersTable, {
        fields: [fulfillmentsTable.order_id],
        references: [customerOrdersTable.id],
    }),
}));

export const checkoutSettingsRelations = relations(checkoutSettingsTable, ({ one }) => ({
    location: one(locationsTable, {
        fields: [checkoutSettingsTable.location_id],
        references: [locationsTable.id],
    }),
}));
