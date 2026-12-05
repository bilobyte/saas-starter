# Services

Keep validation and business rules in the domain service. Use app-neutral DTOs from `@repo/types` for shared service inputs and outputs. Map database rows to DTOs in a mapper beside the service, such as `services/<domain>.mappers.ts`.

For tenant-scoped data, accept `ctx: ServiceContext` and call `DatabaseService.useScope(ctx, { SomeRepository }, callback)`. Use the callback’s `repos` for database operations. When a nested service call belongs to the same transaction, pass the callback’s `scopedCtx` so the nested call reuses the active transaction and tenant scope.

For explicitly global database operations, use `DatabaseService.useUnscoped({ SomeRepository }, callback)`. Omit the context parameter when the operation needs no request, scope, or existing transaction.
