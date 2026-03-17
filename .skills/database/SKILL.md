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

- Current starter schema is intentionally minimal:
  - `auth/` for auth-related helpers
  - `public/` for app-owned starter tables such as `user_profile`
- Use one `_schema.ts` per schema namespace (`pgSchema(...)`).
- Define shared columns through helpers when they actually exist in `src/common`.
- Export tables from each schema folder `index.ts`, then re-export in `src/schema/index.ts`.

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
3. Keep migration output in `packages/database/migrations`.

## Supabase and auth constraints

- `auth.users` is intentionally excluded from Drizzle-managed migrations.
- Auth-backed app logic should reference `authUid` and starter-owned tables instead of trying to manage `auth.users` directly.

## Safety checklist

- New table/column names follow existing snake_case style.
- Relations and indexes are declared together with table definitions.
- Scripts and migrations are consistent with the current schema export surface.
