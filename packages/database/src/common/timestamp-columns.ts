import { timestamp } from "drizzle-orm/pg-core";

// Returns new instances of columns for each table to avoid sharing state
export const timestampColumns = () => ({
    created_at: timestamp('created_at').defaultNow().notNull(),
    updated_at: timestamp('updated_at').defaultNow().$onUpdate(() => new Date()).notNull(),
    deleted_at: timestamp('deleted_at')
});