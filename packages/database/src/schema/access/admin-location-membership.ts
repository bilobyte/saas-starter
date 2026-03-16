import { accessSchema } from "./_schema";
import { primaryKey, uuid } from "drizzle-orm/pg-core";
import { timestampColumns } from "../../common/timestamp-columns";
import { locationsTable } from "../org";
import { userProfileTable } from "../public";

export const adminLocationMembershipTable = accessSchema.table('admin_location_membership', {
    location_id: uuid('location_id').notNull().references(() => locationsTable.id, { onUpdate: 'cascade', onDelete: 'cascade' }),
    user_id: uuid('user_id').notNull().references(() => userProfileTable.user_id, { onUpdate: 'cascade', onDelete: 'cascade' }),
    created_at: timestampColumns().created_at,
}, (table) => [
    primaryKey({ columns: [table.location_id, table.user_id] }),
]);

