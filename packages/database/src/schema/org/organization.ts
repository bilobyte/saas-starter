import { uuid, text, timestamp, check, integer } from 'drizzle-orm/pg-core';
import { orgSchema } from "./_schema";
import { eq, relations, sql } from 'drizzle-orm';
import { locationsTable } from './location';
import { timestampColumns } from '../../common/timestamp-columns';

export const organizationsTable = orgSchema.table('organization', {
    id: integer("id").primaryKey().default(1).notNull(),
    name: text('name').notNull(),
    ...timestampColumns(),
}, (table) => ([
    check("ensure_single_tenant", sql`id = 1`)
]));

export const organizationsRelations = relations(organizationsTable, ({ many }) => ({
    locations: many(locationsTable),
}));