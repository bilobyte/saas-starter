import { text } from "drizzle-orm/pg-core";

export const managedByColumn = (name = 'managed_by') => text(name, { enum: ["organization", "location"] }).notNull();