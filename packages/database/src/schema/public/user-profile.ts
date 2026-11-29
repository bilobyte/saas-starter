import { uuid, text, pgTable } from "drizzle-orm/pg-core";
import { timestampColumns } from "@/common/timestamp-columns";
import { authUsersTable } from "../auth/user";

export const userProfilesTable = pgTable('user_profiles', {
    user_id: uuid('user_id').primaryKey().references(() => authUsersTable.id, { onDelete: "cascade" }),
    email: text('email').notNull(),
    first_name: text('first_name').notNull(),
    last_name: text('last_name'),
    display_name: text('display_name'),
    phone: text('phone'),
    avatar_url: text('avatar_url'),
    ...timestampColumns(),
});