# SaaS Starter

This repository is a reusable SaaS starter monorepo.

It includes the core platform structure:

- `apps/dashboard`: Next.js admin app
- `apps/api`: NestJS API
- `packages/database`: Drizzle + Supabase database package
- `packages/modules`: shared backend domain/services layer
- `packages/types`: shared DTO and HTTP types
- `packages/utils`: shared utilities

## Current State

The workspace identity uses the `@repo/*` scope and the starter is focused on reusable auth, user-profile, dashboard, API, and database foundations.

## Workspace

```bash
pnpm install
pnpm dev
pnpm dev:dashboard
pnpm dev:api
```

## Suggested Next Steps

- Extend the starter with your own domain modules
- Add environment-specific deployment and infrastructure docs
- Add example onboarding or seed data for your target product
