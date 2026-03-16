// Database client
export { createPostgresClient, createDb, type Database, type PostgresClient } from './client';

// All schemas
export * from './schema';

export * from "./types"

// Re-export drizzle utilities for convenience
export {
    eq,
    desc,
    asc,
    ne,
    gt,
    gte,
    lt,
    lte,
    and,
    or,
    not,
    inArray,
    notInArray,
    isNull,
    isNotNull,
    sql,
    type InferSelectModel,
    type InferInsertModel,
    getTableColumns,
} from 'drizzle-orm';

export * from './utils'