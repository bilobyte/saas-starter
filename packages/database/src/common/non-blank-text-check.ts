import { check, type AnyPgColumn } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export function nonBlankTextCheck(name: string, column: AnyPgColumn) {
    return check(name, sql`char_length(trim(${column})) > 0`);
}