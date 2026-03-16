import { drizzle } from 'drizzle-orm/postgres-js';
import postgres, { type Sql } from 'postgres';
import * as schema from './schema';

export type PostgresClient = Sql;

export function createPostgresClient(connectionString: string, opts?: postgres.Options<never>) {
    return postgres(connectionString, {
        prepare: false,
        ...opts,
    });
}

export function createDb(client: PostgresClient) {
    return drizzle(client, { schema });
}

export type Database = ReturnType<typeof createDb>