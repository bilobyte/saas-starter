import type { AnyColumn, GetColumnData, SQL } from "drizzle-orm";
import { sql } from "drizzle-orm";

export function aliasedColumn<T extends AnyColumn>(
    column: T,
    alias: string,
) {
    return sql<GetColumnData<T>>`${column}`.as(alias);
}

