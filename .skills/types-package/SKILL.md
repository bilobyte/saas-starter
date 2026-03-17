---
name: types-package
description: Use when adding or changing shared DTOs and HTTP contracts in packages/types, including exports, naming, and compatibility decisions.
---

# Repo Types Package

## Scope

- Package: `packages/types`
- Purpose: single source of truth for cross-layer DTOs and HTTP contract shapes.
- Consumers: `apps/dashboard`, `apps/mobile`, `apps/api`, `packages/modules`, `packages/utils`.

## Folder conventions

- DTOs live in `packages/types/src/dtos/<domain>/`.
- HTTP contracts live in `packages/types/src/http/<domain>/`.
- Shared domain-level HTTP aliases and common entities should live in `packages/types/src/http/<domain>/common.ts` when they are reused across channels.
- Surface-specific contracts should be split by channel where relevant:
  - `admin/`
  - `public/`
- Shared request/response primitives live in `packages/types/src/http/common/`.

## Naming conventions

- DTO names:
  - `<Entity>Dto`, `Create<Entity>Dto`, `Update<Entity>Dto`.
- HTTP request payload aliases:
  - Default to unprefixed domain aliases in `types/**/<module>/common` style locations when the payload is shared.
  - Prefer shapes like `<Entity>CreateInput = Create<Entity>Dto`, `<Entity>UpdateInput = Update<Entity>Dto`.
  - Only create channel-prefixed aliases such as `Admin<Entity><Action>Input` or `Public<Entity><Action>Input` when the same mutation/query must be distinguished across channels or when channel-specific naming materially improves clarity.
- HTTP responses:
  - `Admin<Entity>Response`, `Public<Entity>Response`, paginated responses via `PaginatedResponse`.
- Query types:
  - Prefer shared unprefixed query aliases first; add channel-prefixed variants only when a channel truly diverges.

## Contract shape conventions

- Keep field keys in `snake_case` to align with existing DB-backed payloads.
- Prefer composition/extension (`extends`, `Omit`) over duplicating large shapes.
- Alias DTOs instead of redefining request bodies when the transport shape is identical.
- Channel-specific payload files should stay thin; if they only re-export a shared/common alias, that is acceptable.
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
2. Decide whether the HTTP payload/query belongs in `<domain>/common.ts` first.
3. Add or update channel files (`entities.ts`, `payloads.ts`, `queries.ts`, `responses.ts`) only for channel-specific contracts or aliases.
4. Re-export from all relevant `index.ts` files.
5. Update API controller signatures and frontend API/hook usage to consume the new types.
6. Add channel-prefixed aliases only when the shared/common name would be ambiguous at the call site.
