import { ViewBaseConfig } from "drizzle-orm";
import { PgView } from "drizzle-orm/pg-core";

export function getViewColumns(view: PgView) {
    return view[ViewBaseConfig]?.selectedFields
}