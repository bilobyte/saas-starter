---
name: architecture
description: Use when adding or refactoring cross-package features in restaurant-system-2; defines monorepo layer boundaries, data flow, and where new code belongs.
---

# RMS Architecture

## Monorepo map

- Apps:
  - `apps/dashboard`: Next.js admin app (server actions + React Query hooks + module-based UI).
  - `apps/api`: NestJS channel/adaptor layer (`admin`, `public`, `mobile`).
  - `apps/mobile`: Expo app with module-based feature folders.
- Packages:
  - `packages/types`: shared DTOs and HTTP contracts (`@starter/types`).
  - `packages/database`: Drizzle schema/client/migrations/scripts (`@starter/database`).
  - `packages/modules`: reusable backend domain services/repos/workflows (`@starter/modules`).
  - `packages/workflow`: workflow engine primitives (`@starter/workflow`).
  - `packages/utils`: shared helpers (`@starter/utils`).
  - `packages/ui`: shared UI assets (currently icons/resources).
  - `packages/tsconfig`: shared TypeScript configs.

## Layer boundaries (keep these strict)

- `@starter/types` is the API contract source of truth.
- `@starter/database` owns table/schema definitions and DB utility exports.
- `@starter/modules` owns reusable domain logic and repository operations.
- `apps/api` should stay thin: auth/guards, transport params, and response mapping.
- `apps/dashboard` and `apps/mobile` should consume HTTP contracts from `@starter/types`, not redefine payload/response shapes locally.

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

- Contract names and response keys match `@starter/types`.
- New channel controllers delegate business logic to `@starter/modules` services.
- No new domain logic buried in controller methods.
- Exports are wired through package/app `index.ts` files where that module currently uses barrels.
