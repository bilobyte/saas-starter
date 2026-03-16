---
name: api-backend
description: Use when adding or refactoring NestJS endpoints in apps/api/src/channels, including guards, controller contracts, mapper boundaries, and endpoint workflow.
---

# RMS API Backend

## Scope

- App: `apps/api`
- Architecture: channel/adaptor layer over reusable domain services in `@starter/modules`.

## Channel structure

- `channels/admin`: authenticated admin endpoints and access control.
- `channels/public`: public catalog/location endpoints.
- `channels/mobile`: reserved for mobile-specific API surface.

Keep channel modules focused on orchestration; reusable domain logic belongs in `packages/modules`.

## Auth and guard flow

- Global guard: `SupabaseAuthnGuard` (registered as `APP_GUARD` in `authn/authn.module.ts`).
- Use `@Public()` for endpoints that skip bearer-token auth.
- Use channel-specific guards for authorization concerns (for example `AdminLocationGuard`, `OwnerGuard`).
- Location-scoped endpoints should require `x-location-id` where applicable.

## Controller conventions

- Use `@starter/types` for `@Body`, `@Query`, and response signatures.
- Keep handlers thin:
  - parse/normalize request params
  - call module service
  - map output to channel contract shape
- Avoid embedding business rules or complex DB decisions in controllers.

## Mapper conventions

- Channel mappers translate module DTOs into channel entities.
- Keep mapper files close to channel feature (`mappers.ts`) and pure (no side effects).

## Error handling conventions

- Throw Nest HTTP exceptions from services/controllers when needed.
- Let `AllExceptionFilter` shape error payloads consistently.
- Repository-level low-level failures should surface as domain/service errors, not raw DB errors.

## Endpoint implementation workflow

1. Define/extend HTTP contract in `packages/types`.
2. Implement or reuse domain behavior in `packages/modules`.
3. Add controller + module wiring in `apps/api/src/channels/<surface>/<domain>`.
4. Add/update mapper transforms.
5. Apply guards/decorators based on auth surface.
6. Verify response shape matches the type contract exactly.
