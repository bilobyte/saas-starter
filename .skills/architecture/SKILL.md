---
name: architecture
description: Use when adding or refactoring cross-package features in this repo; defines monorepo layer boundaries, data flow, and where new code belongs.
---

# Repo Architecture

## Monorepo map

- Apps:
  - `apps/admin`: Next.js admin app with auth, user-profile, base layout, and reusable UI primitives.
  - `apps/api`: NestJS channel/adaptor layer (`admin`, `public`).
- Packages:
  - `packages/types`: shared DTOs and HTTP contracts (`@repo/types`).
  - `packages/database`: Drizzle schema/client/migrations/scripts (`@repo/database`).
  - `packages/modules`: reusable backend domain services/repos (`@repo/modules`).
  - `packages/utils`: shared helpers (`@repo/utils`).
  - `packages/tsconfig`: shared TypeScript configs.

## Layer boundaries (keep these strict)

- `@repo/types` is the API contract source of truth.
- `@repo/database` owns table/schema definitions and DB utility exports.
- `@repo/modules` owns reusable domain logic and repository operations.
- `apps/api` should stay thin: auth/guards, transport params, and response mapping.
- `apps/web` should consume HTTP contracts from `@repo/types`, not redefine payload/response shapes locally.
- HTTP contract types are adapter-layer contracts. Do not push them into `@repo/modules` repositories.
- `@repo/modules` may expose domain services with DTO inputs/outputs, but repositories should use database types and module-local query/persistence types.
- Tenant-scoped module services accept `ServiceContext` when the operation needs request, access scope, or transaction context.
- `ServiceContext` is not universal boilerplate; service methods that are pure or truly unscoped should not take it.
- Scoped database work goes through `DatabaseService.useScope`; global work must deliberately use `useUnscoped`.

## Feature flow for new domain behavior

1. Add or extend DTO + HTTP contract in `packages/types/src`.
2. Add schema/types/migrations in `packages/database` if storage changes.
3. Implement reusable domain logic in `packages/modules/src/<domain>`.
4. Expose endpoint in `apps/api/src/channels/<surface>/<domain>`.
5. Consume endpoint from `apps/web/src/modules/*` via the web app API client.

API channels are responsible for mapping HTTP query/payload/response contracts into service calls. Module repositories must remain reusable without HTTP context.
API channels also construct/pass `ServiceContext` for scoped service operations; modules apply the scope through `DatabaseService`.

## Channel intent (apps/api)

- `channels/admin`: authenticated admin surface.
- `channels/public`: public surface for login/session entrypoints.

## Consistency checks before finishing

- Contract names and response keys match `@repo/types`.
- New channel controllers delegate business logic to `@repo/modules` services.
- No new domain logic buried in controller methods.
- Exports are wired through package/app `index.ts` files where that module currently uses barrels.
