#!/usr/bin/env bash

# Resolve the directory of this script (handles symlinks)
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"

cd "$SCRIPT_DIR" || exit 1
cd ..

npx drizzle-kit generate --custom --name access_functions
cp src/schema/access/functions/access.functions.sql \
    migrations/0001_access_functions.sql

npx drizzle-kit generate --custom --name supabase_buckets
cp src/schema/storage/storage.buckets.sql \
    migrations/0002_supabase_buckets.sql

npx drizzle-kit generate --custom --name supabase_buckets_rls
cp src/schema/storage/storage.rls.sql \
    migrations/0003_supabase_buckets_rls.sql