import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' })

export default defineConfig({
    schema: './src/schema/index.ts',
    out: './migrations',
    entities: {
        roles: {
            provider: "supabase"
        },
    },
    dialect: 'postgresql',
    dbCredentials: {
        url: process.env.DATABASE_URL!,
    },
    // Filter by your Postgres schemas
    schemaFilter: [
        'public',
        'catalog',
        'org',
        'access',
        'ordering',
        '!auth'
    ],
    tablesFilter: [
        '!auth.users'
    ],
    strict: true,
    verbose: true,
});
