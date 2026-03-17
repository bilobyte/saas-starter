---
name: database
description: Use when changing schema, migrations, SQL policies/functions, or seed scripts in packages/database.
---

# Repo Database

## Scope

- Package: `packages/database`
- Owns:
  - Drizzle schema definitions (`src/schema`)
  - typed DB client (`src/client.ts`)
  - exported schema/types API (`src/index.ts`, `src/types/index.ts`)
  - migration files (`migrations/`)
  - SQL policy/function scripts (`src/schema/**/*.sql`)
  - DB utility scripts (`scripts/`)

## Schema conventions

- Split by Postgres schema/domain folders (`catalog`, `org`, `public`, `access`, `auth`).
- Use one `_schema.ts` per schema namespace (`pgSchema(...)`).
- Define shared columns through helpers (`timestampColumns`, `priceColumn`) when applicable.
- Export tables from each domain `index.ts`, then re-export in `src/schema/index.ts`.

## Type conventions

- Keep `types.ts` files in each schema folder with:
  - `XxxSelect`
  - `XxxRow`
  - `XxxInsert`
  - `XxxUpdate` (`Partial<...Insert>`)
  - `XxxView`
- Aggregate these in `src/types/index.ts`.

## Migration and SQL workflow

1. Update Drizzle schema TypeScript files.
2. Generate migrations via package scripts (`db:generate`, `db:migrate`, `db:push` as appropriate).
3. For SQL-only artifacts (functions, RLS, storage policies):
  - edit SQL files under `src/schema/.../*.sql`
  - ensure order is reflected in `scripts/db-apply-sql.ts` (`SQL_FILES`)
  - generate custom migration entries via `scripts/generate-migration-files.sh` when needed
4. Keep migration output in `packages/database/migrations`.

## Supabase and auth constraints

- `auth.users` is intentionally excluded from Drizzle-managed migrations.
- Access logic functions (for example `access.is_owner`, `access.has_admin_location_membership`) should stay in SQL files under `src/schema/access/functions`.
- Storage policy changes belong in `src/schema/storage/*.sql` and must be applied/migrated together.

## Safety checklist

- New table/column names follow existing snake_case style.
- Relations and indexes are declared together with table definitions.
- Added SQL files are included in application order and have matching migration artifacts.
- Scripts and migrations are consistent with the current schema export surface.
