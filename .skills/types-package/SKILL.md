---
name: types-package
description: Use when adding or changing shared DTOs and HTTP contracts in packages/types, including exports, naming, and compatibility decisions.
---

# Repo Types Package

## Scope

- Package: `packages/types`
- Purpose: single source of truth for cross-layer DTOs and HTTP contract shapes.
- Consumers: `apps/admin`, `apps/api`, `packages/modules`, `packages/utils`.
- `packages/modules` may consume DTOs for service inputs/outputs, but must not consume HTTP request/response/query aliases in repositories or domain internals.

## Folder conventions

- DTOs live in `packages/types/src/dtos/<domain>/`.
- Keep DTO files contextual. Do not place all domain DTOs directly in `index.ts`.
- Use `index.ts` only as a barrel that re-exports contextual DTO files.
- Name contextual DTO files after the entity or concept they contain:
  - `<Entity>.ts` for `<Entity>Dto`, `Create<Entity>Dto`, `Update<Entity>Dto`.
  - Examples:
    - `booking-traveler.ts` for `BookingTravelerDto` and related payload DTOs.
    - `travel-package.ts` for travel package DTOs.
- HTTP contracts live in `packages/types/src/http/<domain>/`.
- HTTP contracts are for adapter layers (`apps/api`, `apps/admin`) and API clients, not persistence repositories.
- Shared domain-level HTTP aliases should live in `packages/types/src/http/<domain>/common/`.
- Use `common/payloads.ts` for shared mutation payload aliases.
- Add `common/queries.ts` only when a domain has shared query types across channels.
- Surface-specific contracts should be split by channel where relevant:
  - `admin/`
  - `public/`
- Shared request/response primitives live in `packages/types/src/http/common/`.

## Naming conventions

- DTO names:
  - `<Entity>Dto`, `Create<Entity>Dto`, `Update<Entity>Dto`.
- HTTP request payload aliases:
  - Default to unprefixed domain aliases in `<domain>/common/payloads.ts` when the payload is shared.
  - Prefer shapes like `<Entity>CreateInput = Create<Entity>Dto`, `<Entity>UpdateInput = Update<Entity>Dto`.
  - Only create channel-prefixed aliases such as `Admin<Entity><Action>Input` or `Public<Entity><Action>Input` when the same mutation/query must be distinguished across channels or when channel-specific naming materially improves clarity.
- HTTP responses:
  - `Admin<Entity>Response`, `Public<Entity>Response`, paginated responses via `PaginatedResponse`.
- Query types:
  - Define `<Entity>GetQuerySchema` and `<Entity>ListQuerySchema` in the channel’s `queries.ts`. For the API channel, use `http/<domain>/api/queries.ts`. Export both schemas and their inferred types through the channel’s `index.ts`.
  - Use `createGetParamsSchema` and `createListParamsSchema` from `http/common`. When both operations support the same includes, pass the same `as const` list of relation names to both. The route path supplies the resource ID.
  - Prefer shared unprefixed query aliases first; add channel-prefixed variants only when a channel truly diverges.

Example for `http/visit/api/queries.ts`:

```ts
import type { z } from "zod";
import { createGetParamsSchema, createListParamsSchema } from "../../common";

const relations = ["project", "location", "assignees", "teams"] as const;

export const VisitGetQuerySchema = createGetParamsSchema({ relations });
export type VisitGetQuery = z.infer<typeof VisitGetQuerySchema>;

export const VisitListQuerySchema = createListParamsSchema({ relations });
export type VisitListQuery = z.infer<typeof VisitListQuerySchema>;
```

## Contract shape conventions

- Define owned DTOs and HTTP contracts as Zod 4 schemas, with types derived via `z.infer`.
- Use `z.strictObject` for owned object shapes and compose with `pick`, `omit`, `extend`, and `partial`.
- Pair each DTO type with its full type name plus `Schema`, for example `UserProfileDtoSchema` and `CreateUserProfileDtoSchema`.
- In HTTP `entities.ts`, export the client-facing `<Entity>Schema` and infer `<Entity>` from it. Response schemas use that HTTP entity. When both shapes match, alias the DTO schema there.
- Export `<ContractName>Schema` alongside each HTTP contract type.
- Reuse the same schema when DTO and transport shapes match; do not duplicate shape declarations.
- Preserve SDK-owned Supabase user/session types and internal request context types.
- Attach shared input schemas with NestJS 12 `@Body({ schema })` / `@Query({ schema })`; the global `ZodValidationPipe` validates with Zod 4 `safeParseAsync` and returns parsed values. Do not instantiate pipes in controllers.

- Use `camelCase` for attribute keys in DTOs, HTTP contracts, and their Zod schemas (for example, `organizationId` and `createdAt`). Map database columns such as `organization_id` and `created_at` to those keys when building the DTO.
- Prefer schema composition over duplicating large shapes.
- Alias DTOs instead of redefining request bodies when the transport shape is identical.
- Channel-specific `payloads.ts` files should stay thin; if they only alias a shared/common payload type, that is acceptable.
- Keep API client shared types (`ApiResponse`, `ApiError`, `BaseApiErrorCode`) in `http/common/response.ts`.

## Export conventions

- Every leaf folder should expose its public API via local `index.ts`.
- Bubble exports upward:
  - domain-level `index.ts`
  - `packages/types/src/http/index.ts`
  - `packages/types/src/index.ts`
- After adding files, verify exports from root package entry are reachable via `@repo/types`.

## Workflow for adding a new contract

1. Add or update DTO in `src/dtos/<domain>`.
2. Add or update shared mutation payloads in `<domain>/common/payloads.ts` first.
3. Add `<domain>/common/queries.ts` only when queries are shared across channels.
4. Add or update channel files (`entities.ts`, `payloads.ts`, `queries.ts`, `responses.ts`) only for channel-specific contracts or aliases.
5. Re-export from all relevant `index.ts` files.
6. Update API controller signatures and frontend API/hook usage to consume the new types.
7. Add channel-prefixed aliases only when the shared/common name would be ambiguous at the call site.
