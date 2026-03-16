import { boolean, timestamp, pgTable } from "drizzle-orm/pg-core";

export const systemStateTable = pgTable('system_state', {
    id: boolean('id').primaryKey().default(true),
    initialized_at: timestamp('initialized_at'),
});