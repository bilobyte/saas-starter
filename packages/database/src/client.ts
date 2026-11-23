import { drizzle } from 'drizzle-orm/postgres-js';
import postgres, { type Sql } from 'postgres';
import * as schema from './schema';

// CJS bundlers may expose the native ESM namespace instead of its default export.
const postgresFactory = "default" in postgres ? postgres.default as typeof postgres : postgres;

export type PostgresClient = Sql;

export function createPostgresClient(connectionString: string, opts?: postgres.Options<never>) {
    return postgresFactory(connectionString, {
        prepare: false,
        ...opts,
    });
}

export function createDb(client: PostgresClient) {
    return drizzle(client, { schema });
}

export type Database = ReturnType<typeof createDb>
