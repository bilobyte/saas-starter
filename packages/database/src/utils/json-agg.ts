import { sql } from "drizzle-orm";

/**
 * Aggregates all columns of a joined table/view into a JSONB array.
 *
 * Internally uses:
 *   jsonb_agg(to_jsonb(table))
 * with:
 *   - FILTER to exclude null join rows
 *   - COALESCE to guarantee an empty array instead of null
 *
 * Intended for LEFT JOIN scenarios where you want:
 *   parent → children[]
 *
 * Returns a typed SQL fragment that can be used inside a select().
 */
export function jsonAggAll<T>(
  table: any,
  notNullColumn: any
) {
  return sql<T[]>`
      coalesce(
        jsonb_agg(to_jsonb(${table}))
        filter (where ${notNullColumn} is not null),
        '[]'::jsonb
      )
    `;
}