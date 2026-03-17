---
name: admin-modules
description: Use when implementing or refactoring features in apps/dashboard/src/modules, including api/hooks/components/context structure and dashboard module conventions.
---

# Repo Admin Modules

## Scope

- Location: `apps/dashboard/src/modules/*`
- Goal: keep feature logic modular and predictable across API calls, hooks, context, and UI layers.
- Current starter modules are `auth` and `user-profile`. New modules should follow the same structure unless there is a clear reason not to.

## Preferred module layout

```txt
apps/dashboard/src/modules/<domain>/
  api/
  hooks/
  components/
  context/      (optional)
  types.ts      (optional)
  constants.ts  (optional)
  utils.ts      (optional)
  index.ts      (optional)
```

## API layer rules (`api/`)

- API functions should call `makeApiRequest` from `apps/dashboard/src/lib/api-client.ts`.
- In `apps/dashboard`, do not use `*Dto` types from `@repo/types`.
- Treat `*Dto` types as server/module-layer shapes, not admin transport contracts.
- For admin API functions and hooks, use the HTTP/admin contracts from `@repo/types` instead:
  - `Admin*` entities
  - `Admin*Response`
  - `*Input`
- Keep API files focused on transport only (method/path/data/params), not view logic.

## Hooks layer rules (`hooks/`)

- React Query usage belongs in hooks, not in components.
- Keep query keys in `keys.ts`, queries in `queries.ts`, mutations in `mutations.ts`.
- Hooks should unwrap `ApiResponse`, throw on error, and return typed data.

## Component and context rules

- Components should consume hooks/context, not call API request functions directly.
- Use context providers for cross-page UI state (dialogs, selected entities, etc.).
- Keep module-local `types.ts` only for UI/view-model concerns; shared contracts stay in `@repo/types`.
- If an admin-side file needs a request/response shape, prefer the HTTP contract path over DTO imports.

## Routing and access patterns

- Dashboard access uses `validate-dashboard-access.ts`.
- The starter dashboard is workspace-scoped, not location-scoped.
- Route groups under `app/(dashboard)/(workspace)` are internal Next.js grouping only; do not treat them as domain concepts.

## New feature checklist

1. Add/update contract types in `@repo/types`.
2. Add API functions in `modules/<domain>/api`.
3. Add query keys + hooks in `modules/<domain>/hooks`.
4. Consume hooks from UI components.
5. Export module entry points via local `index.ts` where that domain already uses barrels.
