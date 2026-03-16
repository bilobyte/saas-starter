# SaaS Starter

This repository is a starter monorepo derived from `/home/srv/projects/restaurant-system`.

It keeps the platform structure that was already working well:

- `apps/dashboard`: Next.js admin app
- `apps/api`: NestJS API
- `apps/mobile`: Expo mobile app
- `packages/database`: Drizzle + Supabase database package
- `packages/modules`: shared backend domain/services layer
- `packages/types`: shared DTO and HTTP types
- `packages/utils`: shared utilities
- `packages/workflow`: workflow helpers

## Current State

The workspace identity has been renamed to `@starter/*` and the repository has been copied into a clean git repo.

This is still a source-derived scaffold, not a fully domain-neutral starter yet. Restaurant-specific modules, copy, schemas, and seed data are still present and should be extracted or replaced incrementally.

## Workspace

```bash
pnpm install
pnpm dev
pnpm dev:dashboard
pnpm dev:api
pnpm dev:mobile
```

## Suggested Next Cleanup

- Replace restaurant-specific copy in admin and mobile apps
- Extract generic auth, organization, membership, and media foundations
- Replace catalog/order-specific modules with example or starter modules
- Rework database schema and seed scripts into neutral starter defaults
