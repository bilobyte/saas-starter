import "dotenv/config";
import { createPostgresClient, createDb, locationsTable, organizationsTable } from "../../src";
import { DATABASE_URL } from "scripts/constants";
import { isExecutedDirectly, runSeedAsMain } from "./_utils";

export const SEEDED_LOCATION_ID = "00000000-0000-0000-0000-000000000000";

export async function seedLocation() {
    console.log("🌱 Seeding organization + location with deterministic IDs...");

    const client = createPostgresClient(DATABASE_URL);
    const db = createDb(client);

    // Ensure single-tenant organization with stable ID
    await db
        .insert(organizationsTable)
        .values({ id: 1, name: "Test Organization" })
        .onConflictDoNothing();

    // Upsert a single location with a fixed UUID so tests can rely on it
    const [location] = await db
        .insert(locationsTable)
        .values({
            id: SEEDED_LOCATION_ID,
            name: "Test Location",
            address_line1: "Test Street 1",
            address_line2: null,
            city: "Test City",
            postal_code: "00000",
            country_code: "TC",
            country: "Test Country",
            currency_code: "EUR",
            timezone: "Europe/Berlin",
            is_active: true,
        })
        .onConflictDoUpdate({
            target: locationsTable.id,
            set: {
                name: "Test Location",
                address_line1: "Test Street 1",
                address_line2: null,
                city: "Test City",
                postal_code: "00000",
                country_code: "TC",
                country: "Test Country",
                currency_code: "EUR",
                timezone: "Europe/Berlin",
                is_active: true,
            },
        })
        .returning();

    if (!location) {
        throw new Error("Failed to seed deterministic location");
    }
}

async function main() {
    await runSeedAsMain("seed-location", seedLocation);
}

if (isExecutedDirectly(import.meta.url)) {
    void main();
}
