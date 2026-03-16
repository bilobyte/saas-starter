import { uuid, text, integer, boolean, primaryKey, index, unique } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { catalogSchema } from './_schema';
import { productDefinitionsTable } from './product/product-definition';
import { timestampColumns } from '../../common/timestamp-columns';
import { priceColumn } from '@/common/price-column';
import { positionColumn } from '@/common/position-column';
import { locationsTable } from '../org';

// ============================================================
// BUNDLE / COMBO
// ============================================================

export const bundlesTable = catalogSchema.table('bundle', {
    id: uuid('id').primaryKey().defaultRandom(),
    // If null = org-level bundle (available to all locations)
    // If set = local bundle created at and owned by that location
    location_id: uuid('location_id').references(() => locationsTable.id, { onUpdate: 'cascade', onDelete: 'cascade' }),
    name: text('name').notNull(),
    description: text('description'),
    image_url: text('image_url'),
    price_mode: text('price_mode', { enum: ['FIXED', 'COMPUTED'] }).notNull().default('COMPUTED'),
    price_amount: priceColumn("price_amount"),
    is_active: boolean('is_active').notNull().default(true),
    ...timestampColumns(),
}, (table) => [
    index('bundle_location_idx').on(table.location_id),
]).enableRLS()

// ============================================================
// BUNDLE COMPONENT
// ============================================================

export const bundleComponentsTable = catalogSchema.table('bundle_component', {
    id: uuid('id').primaryKey().defaultRandom(),
    bundle_id: uuid('bundle_id').notNull().references(() => bundlesTable.id, { onUpdate: 'cascade', onDelete: 'cascade' }),
    name: text('name').notNull(), // component label shown to customer
    min_quantity: integer('min_quantity').notNull().default(1),
    max_quantity: integer('max_quantity').notNull().default(1),
    position: positionColumn(),
    ...timestampColumns(),
}, (table) => [
    index('bundle_component_bundle_position_idx').on(table.bundle_id, table.position, table.name),
    unique('bundle_component_bundle_name_unique').on(table.bundle_id, table.name),
]);

// ============================================================
// BUNDLE COMPONENT <-> PRODUCT LINK
// ============================================================

export const bundleComponentProductDefinitionLinksTable = catalogSchema.table('bundle_component_product_link', {
    bundle_component_id: uuid('bundle_component_id').notNull().references(() => bundleComponentsTable.id, { onUpdate: 'cascade', onDelete: 'cascade' }),
    product_definition_id: uuid('product_id').notNull().references(() => productDefinitionsTable.id, { onUpdate: 'cascade', onDelete: 'cascade' }),
    price_adjustment: priceColumn("price_adjustment"),
    is_default: boolean('is_default').notNull().default(false),
    ...timestampColumns(),
}, (table) => [
    primaryKey({ columns: [table.bundle_component_id, table.product_definition_id] }),
    index('bundle_component_product_link_product_idx').on(table.product_definition_id),
]);

// ============================================================
// RELATIONS
// ============================================================

export const bundlesTableRelations = relations(bundlesTable, ({ many, one }) => ({
    components: many(bundleComponentsTable),
    location: one(locationsTable, {
        fields: [bundlesTable.location_id],
        references: [locationsTable.id],
    }),
}));

export const bundleComponentsTableRelations = relations(bundleComponentsTable, ({ one, many }) => ({
    bundle: one(bundlesTable, {
        fields: [bundleComponentsTable.bundle_id],
        references: [bundlesTable.id],
    }),
    productDefinitions: many(bundleComponentProductDefinitionLinksTable),
}));

export const bundleComponentProductDefinitionLinksTableRelations = relations(bundleComponentProductDefinitionLinksTable, ({ one }) => ({
    bundleComponent: one(bundleComponentsTable, {
        fields: [bundleComponentProductDefinitionLinksTable.bundle_component_id],
        references: [bundleComponentsTable.id],
    }),
    productDefinition: one(productDefinitionsTable, {
        fields: [bundleComponentProductDefinitionLinksTable.product_definition_id],
        references: [productDefinitionsTable.id],
    }),
}));
