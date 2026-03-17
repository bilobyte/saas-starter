---
name: modules-package
description: Use when implementing or refactoring reusable backend domain logic in packages/modules, including service/repository/module/workflow patterns.
---

# Repo Modules Package

## Scope

- Package: `packages/modules`
- Purpose: reusable NestJS domain modules that sit between API channels and the database layer.

## Domain structure pattern

Each domain should follow this general pattern:

```txt
packages/modules/src/<domain>/
  <domain>.module.ts
  <domain>.service.ts
  <domain>.repo.ts (or repositories/)
  mappers.ts
  index.ts
```

Catalog currently uses expanded `services/`, `repositories/`, and `workflows/` subfolders; follow existing domain pattern when extending it.

## Repository conventions

- Repos use `DatabaseService` from `packages/modules/src/database`.
- Prefer Drizzle table/types from `@repo/database` (`*Table`, `*Row`, `*Insert`, `*Update`).
- Keep repositories focused on persistence and query composition.
- Throw `RepositoryError` for expected mutation failures (missing returned row on create/update).

## Service conventions

- Services own business rules, orchestration, and validation.
- Services return `@repo/types` DTO shapes, usually via explicit mappers.
- Keep mapping logic in `mappers.ts` (or dedicated mapper files), not inline in controllers.
- Do **not** use channel-scoped prefixed HTTP types (`Admin*`, `Public*`, etc.) inside `packages/modules`.
- In `packages/modules`, use shared/common contracts (non-prefixed DTO/query types) from `@repo/types`.
- Prefixed request/response contracts are for app/channel layers (`apps/api`, `apps/dashboard`, `apps/mobile`) only.

## Module wiring conventions

- `*.module.ts` should provide repos/services and export the service API needed by consumers.
- Domain package `index.ts` should export module/service/repo/mappers intentionally.
- Root `packages/modules/src/index.ts` should only export stable public entry points.

## Workflow conventions (skip for now and don't use anywhere)

- Workflows are built on the repo workflow layer when present, through helpers in `common/workflow-helpers`.
- Use `nestStep` and `nestWorkflow` for steps that need `ModulesContainer`.
- Keep workflow steps deterministic and side-effect boundaries explicit (for example event emission steps).

## Change checklist

1. Confirm DTO/HTTP contract changes in `@repo/types`.
2. Add/update repo operations with typed DB primitives.
3. Add/update service methods and mapper transforms.
4. Wire providers/exports in domain module.
5. Re-export from domain and root `index.ts` where required.

## Build and typecheck
```bash
pnpm typecheck
pnpm build
```
