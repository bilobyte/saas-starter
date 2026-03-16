import { uuid, text, boolean, unique } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { catalogSchema } from './_schema';
import { productDefinitionsTable } from './product/product-definition';
import { timestampColumns } from '../../common/timestamp-columns';
import { productDefinitionTagLinksTable } from './product/product-definition-links';

export const tagsTable = catalogSchema.table('tag', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    is_system: boolean('is_system').notNull().default(false), // cannot be edited or deleted by users
    key: text('key').notNull(),
    ...timestampColumns(),
}, (table) => [
    unique('tag_name_key_unique').on(table.name, table.key),
]);

// ============================================================
// RELATIONS
// ============================================================

export const tagsTableRelations = relations(tagsTable, ({ many }) => ({
    productDefinitions: many(productDefinitionTagLinksTable),
}));