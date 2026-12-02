---
name: types-package
description: Use when adding or changing shared DTOs and HTTP contracts in packages/types, including exports, naming, and compatibility decisions.
---

# Types package

Choose the guide for the contract you are changing.

- For domain entities and service inputs or outputs, read [DTOs](references/dtos.md).
- For client-facing entities, request bodies, queries, or responses, read [HTTP contracts](references/http.md).

Define owned contracts with Zod 4. Use `z.strictObject` for objects, infer TypeScript types with `z.infer`, and export each type alongside its schema. Use camelCase for contract fields and map database column names at the service boundary.

Use `index.ts` files for re-exports. Export public contracts through the domain and layer indexes so consumers can import them from `@repo/types`.
