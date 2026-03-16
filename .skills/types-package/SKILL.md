---
name: types-package
description: Use when adding or changing shared DTOs and HTTP contracts in packages/types, including exports, naming, and compatibility decisions.
---

# RMS Types Package

## Scope

- Package: `packages/types`
- Purpose: single source of truth for cross-layer DTOs and HTTP contract shapes.
- Consumers: `apps/dashboard`, `apps/mobile`, `apps/api`, `packages/modules`, `packages/utils`.

## Folder conventions

- DTOs live in `packages/types/src/dtos/<domain>/`.
- HTTP contracts live in `packages/types/src/http/<domain>/`.
- Surface-specific contracts should be split by channel where relevant:
  - `admin/`
  - `public/`
- Shared request/response primitives live in `packages/types/src/http/common/`.

## Naming conventions

- DTO names:
  - `<Entity>Dto`, `Create<Entity>Dto`, `Update<Entity>Dto`.
- HTTP request payload aliases:
  - `Admin<Entity><Action>Input`, `Public<Entity><Action>Input`. (E.g. `AdminProductCreateInput`, `PublicProductGetParams`)
- HTTP responses:
  - `Admin<Entity>Response`, `Public<Entity>Response`, paginated responses via `PaginatedResponse`.
- Query types:
  - extend shared `Admin<Entity>ListParams` and `Public<Entity>GetParams` from `http/common/request.ts`.

## Contract shape conventions

- Keep field keys in `snake_case` to align with existing DB-backed payloads.
- Prefer composition/extension (`extends`, `Omit`) over duplicating large shapes.
- Reuse shared primitives from `packages/types/src/dtos/common.ts` (for example `Scope`) instead of redefining scope unions in domain DTOs.
- Keep API client shared types (`ApiResponse`, `ApiError`, `BaseApiErrorCode`) in `http/common/response.ts`.

## Export conventions

- Every leaf folder should expose its public API via local `index.ts`.
- Bubble exports upward:
  - domain-level `index.ts`
  - `packages/types/src/http/index.ts`
  - `packages/types/src/index.ts`
- After adding files, verify exports from root package entry are reachable via `@starter/types`.

## Workflow for adding a new contract

1. Add or update DTO in `src/dtos/<domain>`.
2. Add or update HTTP `entities.ts`, `payloads.ts`, `queries.ts`, `responses.ts` in `src/http/<domain>/<surface>`.
3. Re-export from all relevant `index.ts` files.
4. Update API controller signatures and frontend API/hook usage to consume the new types.
5. Keep backward-compat aliases only when existing call sites still depend on old names.

## Migration direction note

- Public catalog contracts are product/category oriented in `packages/types/src/http/catalog/public/*`.
- Some mobile code still references legacy menu-item naming. New contract work should prefer current product/category naming and only add compatibility aliases intentionally.
