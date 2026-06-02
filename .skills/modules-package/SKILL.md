---
name: modules-package
description: Use when implementing or refactoring reusable backend domain logic in packages/modules, including service/repository/module patterns.
---

# Repo Modules Package

## Scope

- Package: `packages/modules`
- Purpose: reusable NestJS domain modules that sit between API channels and the database layer.

## Domain structure pattern

Real domain modules should follow the restaurant-system category module shape. Prefer feature folders with explicit subfolders for persistence, service orchestration, and module-local types.

```txt
packages/modules/src/<optional-area>/<domain>/
  repositories/
    <domain>.repo.ts
    <domain>.read-repo.ts       # optional, for complex read models/list queries
    index.ts
  services/
    <domain>.service.ts
    <domain>.mappers.ts
    index.ts
  types/
    <domain>.query.ts           # module-local list/get query types
    <domain>.types.ts           # module-local read models/helpers
    index.ts
```

For simple top-level domains, `packages/modules/src/<domain>/...` is acceptable, but keep the same internal `repositories/`, `services/`, and `types/` folders once the domain has real behavior.

Optional Nest module/export files may be added when the domain needs Nest provider wiring:

```txt
packages/modules/src/<optional-area>/<domain>/
  <domain>.module.ts
  index.ts
```

Current starter domains are intentionally small:
- `auth`
- `user-profile`

## Repository conventions

- Repos receive a `TxClient` and are instantiated by `DatabaseService.useScope` / `useUnscoped`.
- Do not inject `DatabaseService` directly into new repositories.
- Prefer Drizzle table/types from `@repo/database` (`*Table`, `*Row`, `*Insert`, `*Update`).
- Repositories are module-internal persistence tools. Do not use another module's repository from a service.
- Keep repositories focused on persistence and query composition.
- Use `<domain>.repo.ts` for mutation/simple orchestration and `<domain>.read-repo.ts` for complex read/list/count query models when splitting improves clarity.
- Repositories must not import HTTP contract types from `@repo/types`.
- Repositories must not use channel request/response/query aliases such as `Admin*`, `Public*`, `Client*`, or any type from `packages/types/src/http`.
- Repository list/get filters should use module-local query types under `packages/modules/src/<area>/<domain>/types/`, for example `<entity>.query.ts`.
- Repository mutation inputs should use database insert/update types or module-local persistence command types, not HTTP payload aliases.
- Throw `RepositoryError` for expected mutation failures (missing returned row on create/update).

## Service conventions

- Services own business rules, orchestration, and validation.
- Services may use their own module's repositories directly.
- If a service needs another domain, inject and call that domain's service instead of importing its repository. This preserves domain workflows, validation, side effects, and invariants.
- Cross-service calls that must share transaction/scope should pass `scopedCtx` from `DatabaseService.useScope`.
- If multi-domain orchestration becomes large or cyclic, create an application/workflow service rather than reaching across repository boundaries.
- Services that read/write tenant-scoped data should accept a `ctx: ServiceContext` parameter from `packages/modules/src/types/service-context.ts`.
- `ctx` is not mandatory for every service method; omit it for pure functions, global/unscoped operations, or methods that genuinely do not need request/scope/transaction context.
- Use `DatabaseService.useScope(ctx, { SomeRepository }, async ({ scopedCtx, repos }) => ...)` for tenant-scoped database work. This applies the access scope and provides transaction-bound repositories.
- Use `DatabaseService.useUnscoped({ SomeRepository }, async ({ repos, tx }) => ...)` only for explicitly global operations that must not require tenant scope.
- Pass `scopedCtx` into nested service/domain calls when they must participate in the same scoped transaction.
- Services return `@repo/types` DTO shapes, usually via explicit mappers.
- Keep mapping logic in `services/<domain>.mappers.ts` (or dedicated mapper files), not inline in controllers.
- Do **not** use channel-scoped prefixed HTTP types (`Admin*`, `Public*`, etc.) inside `packages/modules`.
- In `packages/modules`, use DTOs from `@repo/types` only at the service boundary when they represent domain data or app-neutral mutation commands.
- Do not use HTTP query/payload/response aliases from `@repo/types` inside repositories or domain internals.
- Prefixed request/response contracts are for app/channel layers (`apps/api`, `apps/admin`) only.
- API channel layers map HTTP queries/payloads into service DTOs or module-local query types before calling `packages/modules`.

## Module wiring conventions

- `*.module.ts` should provide repos/services and export the service API needed by consumers.
- `repositories/index.ts`, `services/index.ts`, and `types/index.ts` should be local barrels for that subfolder.
- Domain package `index.ts` should export module/service/repo/types intentionally.
- Root `packages/modules/src/index.ts` should only export stable public entry points.

## Workflow conventions

- The starter does not currently include a workflow package or workflow helpers.
- Do not add workflow-specific abstractions inside `packages/modules` unless that package is reintroduced deliberately.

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
