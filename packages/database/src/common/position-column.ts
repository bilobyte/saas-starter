import { text } from "drizzle-orm/pg-core";

export const positionColumn = (name = 'position') => text(name).notNull();