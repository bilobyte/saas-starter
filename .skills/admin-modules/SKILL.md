---
name: admin-modules
description: Use when implementing or refactoring features in apps/dashboard/src/modules, including api/hooks/components/context structure and server-action conventions.
---

# RMS Admin Modules

## Scope

- Location: `apps/dashboard/src/modules/*`
- Goal: keep feature logic modular and predictable across API calls, hooks, and UI layers.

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
- Mark server-side request files with `"use server"` where required by Next server actions.
- In `apps/dashboard`, do not use `*Dto` types from `@starter/types`.
- Treat `*Dto` types as server/module-layer shapes, not admin transport contracts.
- For admin API functions and hooks, use the HTTP/admin contracts from `@starter/types` instead:
  - `Admin*` entities
  - `Admin*Response`
  - `Admin*ListResponse`
  - `Admin*Params`
  - `*Input`
- Keep API files focused on transport only (method/path/data/params), not view logic.

## Hooks layer rules (`hooks/`)

- React Query usage belongs in hooks, not in components.
- Keep query keys in `keys.ts`, queries in `queries.ts`, mutations in `mutations.ts`.
- Hooks should unwrap `ApiResponse`, throw on error, and return typed data.

## Component and context rules

- Components should consume hooks/context, not call API request functions directly.
- Use context providers for cross-page UI state (dialogs, selected entities, etc.).
- Keep module-local `types.ts` only for UI/view-model concerns; shared contracts stay in `@starter/types`.
- If an admin-side file needs a request/response shape, prefer the HTTP contract path over DTO imports.

## Routing and access patterns

- Organization dashboard access uses `validateOrgDashboardAccess`.
- Location-scoped routes validate access via `validateLocationAccess(location_id)`.
- Location context is route-driven through `[location_id]` and `useLocationId`.

## Legacy areas

- `components_deprecated` under catalog is legacy. Do not add new code there.
- New files should be kebab-case even if nearby legacy files are not.

## New feature checklist

1. Add/update contract types in `@starter/types`.
2. Add API functions in `modules/<domain>/api`.
3. Add query keys + hooks in `modules/<domain>/hooks`.
4. Consume hooks from UI components.
5. Export module entry points via local `index.ts` where that domain already uses barrels.
