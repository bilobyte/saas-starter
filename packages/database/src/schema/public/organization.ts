import { text, uuid, pgTable } from "drizzle-orm/pg-core";
import { timestampColumns } from "@/common/timestamp-columns";

export const organizationsTable = pgTable('organizations', {
    id: uuid('id').primaryKey().defaultRandom().notNull(),
    name: text('name').notNull(),
    ...timestampColumns(),
});
