---
name: architecture
description: Use when adding or refactoring cross-package features in this repo; defines monorepo layer boundaries, data flow, and where new code belongs.
---

# Repo Architecture

## Monorepo map

- Apps:
  - `apps/dashboard`: Next.js admin app (server actions + React Query hooks + module-based UI).
  - `apps/api`: NestJS channel/adaptor layer (`admin`, `public`, `mobile`).
  - `apps/mobile`: Expo app with module-based feature folders.
- Packages:
  - `packages/types`: shared DTOs and HTTP contracts (`@repo/types`).
  - `packages/database`: Drizzle schema/client/migrations/scripts (`@repo/database`).
  - `packages/modules`: reusable backend domain services/repos (`@repo/modules`).
  - `packages/utils`: shared helpers (`@repo/utils`).
  - `packages/ui`: shared UI assets (currently icons/resources).
  - `packages/tsconfig`: shared TypeScript configs.

## Layer boundaries (keep these strict)

- `@repo/types` is the API contract source of truth.
- `@repo/database` owns table/schema definitions and DB utility exports.
- `@repo/modules` owns reusable domain logic and repository operations.
- `apps/api` should stay thin: auth/guards, transport params, and response mapping.
- `apps/dashboard` and `apps/mobile` should consume HTTP contracts from `@repo/types`, not redefine payload/response shapes locally.

## Feature flow for new domain behavior

1. Add or extend DTO + HTTP contract in `packages/types/src`.
2. Add schema/types/migrations in `packages/database` if storage changes.
3. Implement reusable domain logic in `packages/modules/src/<domain>`.
4. Expose endpoint in `apps/api/src/channels/<surface>/<domain>`.
5. Consume endpoint from frontend modules (`apps/dashboard/src/modules/*`, `apps/mobile/src/modules/*`) via each app API client.

## Channel intent (apps/api)

- `channels/admin`: authenticated admin surface (location/role checks).
- `channels/public`: public surface (catalog + public location endpoints).
- `channels/mobile`: reserved for mobile-specific API surface (currently minimal).

## Consistency checks before finishing

- Contract names and response keys match `@repo/types`.
- New channel controllers delegate business logic to `@repo/modules` services.
- No new domain logic buried in controller methods.
- Exports are wired through package/app `index.ts` files where that module currently uses barrels.
