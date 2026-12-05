---
name: modules-package
description: Use when implementing or refactoring reusable backend domain logic in packages/modules, including service/repository/module patterns.
---

# Modules package

- For business rules, DTO mapping, or transaction scope, read [Services](references/services.md).
- For persistence, query filters, or read models, read [Repositories](references/repositories.md).

Give each repository responsibility for its own domain’s persistence. When a use case spans domains, the service coordinates the work through the owning domains’ service APIs.

Keep channel-specific HTTP contracts in the apps. API channels translate requests into domain DTOs or module-local query types before calling a service.

Follow `packages/modules/src/organization` when laying out a new domain. Group services and repositories in their own folders and add `types/` when the domain needs local types. Register services in the Nest module and export the ones consumers need. Use folder and domain `index.ts` files for re-exports, and expose stable entry points through `packages/modules/src/index.ts`.
