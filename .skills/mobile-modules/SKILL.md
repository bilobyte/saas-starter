---
name: mobile-modules
description: Use when building or refactoring feature modules in apps/mobile/src/modules, including api/hooks/context/service layering and location handling.
---

# RMS Mobile Modules

## Scope

- Location: `apps/mobile/src/modules/*`
- Pattern: lightweight feature modules composed from `api`, `hooks`, `context`, `services`, and local `types`.

## Typical layout

```txt
apps/mobile/src/modules/<domain>/
  api/
  hooks/        (if query-driven)
  context/      (for shared runtime state)
  services/     (feature service wrappers)
  components/   (optional)
  types.ts
  utils.ts
  index.ts
```

Folders are optional; keep only what the module uses.

## API and data-fetching rules

- API calls go through `apps/mobile/src/lib/api-client.ts` (`makeApiRequest`).
- Keep endpoint transport logic in `api/*` files.
- React Query hooks in `hooks/*` should own cache keys and response unwrapping.
- Do not call Axios directly from screens/components.

## State conventions

- Auth state lives in `modules/auth/context/auth-context.tsx` and `modules/auth/services/auth.service.ts`.
- Location selection lives in `modules/location/context/location-context.tsx` and must sync `setCurrentLocation(...)` in the API client.
- Persistent client state uses storage wrappers from `apps/mobile/src/lib/storage`.

## Contract usage

- Import request/response/entity types from `@starter/types`.
- Prefer current product/category contract naming for new work.
- If touching legacy menu-item naming call sites, migrate intentionally and keep compatibility isolated to module boundaries.

## New feature checklist

1. Add/update `@starter/types` contracts first.
2. Create/extend module `api/*` functions.
3. Add `hooks/*` and stable query keys (if remote data).
4. Add context/service only if state must outlive a single screen.
5. Re-export stable module API from `index.ts`.
