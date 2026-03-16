import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";

import { createPostgresClient, createDb } from "@/client"
import { childTable, childView, parentTable } from "@/schema"
import { eq, getTableColumns, sql, ViewBaseConfig } from "drizzle-orm";
import { cities } from "drizzle-seed";
import { alias } from "drizzle-orm/pg-core";
import { jsonAggAll } from "@/utils/json-agg";
import { getViewColumns } from "@/utils/get-view-columns";

export async function main() {
    process.env.DATABASE_URL = "postgresql://postgres:postgres@localhost:54322/postgres";
    const url = process.env.DATABASE_URL;
    console.log(url)
    if (!url) {
        throw new Error(
            "DATABASE_URL is not set. Create packages/database/.env.local with DATABASE_URL=postgresql://... (e.g. Supabase local: port 54322)"
        );
    }
    const client = createPostgresClient(url);
    const db = createDb(client);

    // random between 0 and 100
    const random = Math.floor(Math.random() * 100)
    const city = cities[random]

    const [parent] = await db.insert(parentTable).values({
        name: `${city}`
    }).returning()

    const [child1] = await db.insert(childTable).values({
        name: `rel to ${city}`,
        parent_id: parent.id,
    }).returning()

    const [child2] = await db.insert(childTable).values({
        name: `rel 2 to ${city}`,
        parent_id: parent.id,
    }).returning()


    // console.log(rows)
    // const rows = await db.select().from(experimentView)
    // const rows = await db.query.parentTable.findMany({
    //     with: {
    //         children: true
    //     }
    // })
    const cv = alias(childView, "cv")

    // const rows = await db
    //     .select({
    //         id: parentTable.id,
    //         name: parentTable.name,
    //         description: parentTable.description,
    //         childrens: jsonAggAll<typeof cv.$inferSelect>(cv, cv.id),
    //     })
    //     .from(parentTable)
    //     .leftJoin(cv, eq(cv.parent_id, parentTable.id))
    //     .groupBy(parentTable.id);
    
    const rows = await db
        .select({
            ...getViewColumns(childView)
        })
        .from(childView)

    console.log(JSON.stringify(rows, null, 2));
    process.exit(0)
}

main()