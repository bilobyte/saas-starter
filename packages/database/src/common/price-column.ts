import { integer } from "drizzle-orm/pg-core";

/** Minor unit of currency */
export const priceColumn = (name: string) => integer(name).notNull().default(0);