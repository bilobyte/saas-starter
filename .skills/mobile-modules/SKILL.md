---
name: mobile-modules
description: Use only if a mobile app is added back to this repo; covers module conventions for apps/mobile/src/modules.
---

# Repo Mobile Modules

## Scope

- The starter does not currently ship an `apps/mobile` app.
- Use this skill only if a mobile app is added back into the repo.
- If mobile is reintroduced, mirror the same contract-first layering used by `apps/dashboard`.

## Guidance if mobile returns

- Create `apps/mobile/src/modules/*` with the same separation of concerns used in the dashboard:
  - transport in `api/`
  - cache/data hooks in `hooks/`
  - shared screen state in `context/` only when needed
- Import contracts from `@repo/types`.
- Keep mobile-specific compatibility layers local to the mobile app rather than polluting shared packages.
