import { createPostgresClient, createDb } from "../../src/client";
import { tagsTable } from "../../src/schema";
import { DATABASE_URL } from "scripts/constants";
import { isExecutedDirectly, runSeedAsMain } from "./_utils";

const SYSTEM_TAGS = [
    { name: "Popular", key: "popular" },
    { name: "Vegan", key: "vegan" },
    { name: "Vegetarian", key: "vegetarian" },
    { name: "Gluten-Free", key: "gluten-free" },
    { name: "Spicy", key: "spicy" },
    { name: "New", key: "new" },
    { name: "Best Seller", key: "best-seller" },
    { name: "Limited Time", key: "limited-time" },
    { name: "Alcohol-Free", key: "alcohol-free" },
    { name: "Contains Nuts", key: "contains-nuts" },
];

export async function seedSystemTags() {
    console.log("🌱 Seeding system tags...");

    const client = createPostgresClient(DATABASE_URL);
    const db = createDb(client);

    console.log(`Processing ${SYSTEM_TAGS.length} system tags...`);

    await db.insert(tagsTable)
        .values(SYSTEM_TAGS.map(tag => ({
            ...tag,
            is_system: true,
        })))
        .onConflictDoNothing({ target: [tagsTable.name, tagsTable.key] });
}

async function main() {
    await runSeedAsMain("seed-system-tags", seedSystemTags);
}

if (isExecutedDirectly(import.meta.url)) {
    void main();
}
