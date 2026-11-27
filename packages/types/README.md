# @repo/types

Shared DTOs and HTTP contracts for the API, web app, and backend modules.

## Structure

- `src/dtos/<domain>/`: domain schemas and inferred DTOs.
- `src/http/<domain>/common/`: shared payloads and responses.
- `src/http/<domain>/admin/` and `public/`: surface contracts.
- `src/http/common/`: reusable request/response schema factories.
- `src/context/`: internal request/auth context types.

Keep `index.ts` files as export barrels. Export schemas and types from the package root.

## Schema-first contracts (Zod 4)

Define owned DTOs with `z.strictObject`, then infer their TypeScript types:

```ts
import { z } from "zod";

export const ExampleSchema = z.strictObject({
    id: z.string(),
    name: z.string(),
});
export type ExampleDto = z.infer<typeof ExampleSchema>;

export const CreateExampleSchema = ExampleSchema.omit({ id: true });
export type CreateExampleDto = z.infer<typeof CreateExampleSchema>;
```

Compose mutation schemas with `pick`, `omit`, `extend`, and `partial`. Alias the
schema when an HTTP contract has the same shape as a DTO; infer the alias type
from that schema. Preserve existing snake_case wire keys in this starter.
Optional fields may be omitted; nullable fields explicitly accept `null`.
Timestamps use `IsoDateTimeStringSchema` (ISO datetime with UTC or an offset).

Supabase `AuthUser` and `Session` remain SDK-owned types. Auth response aliases
compose them without claiming runtime validation of third-party payloads.
Internal request contexts also remain TypeScript types.

## API validation

Attach the matching schema at each Nest request boundary:

```ts
@Body({ schema: AdminUserProfileUpdateInputSchema })
input: AdminUserProfileUpdateInput
```

NestJS 12 supports schema metadata on `@Body`, `@Query`, and `@Param`. Register
`ZodValidationPipe` once at bootstrap:

```ts
app.useGlobalPipes(new ZodValidationPipe());
```

The pipe lives in `apps/api/src/common/pipes/zod-validation.pipe.ts` and calls
Zod 4's `safeParseAsync` directly on the schema supplied through parameter
metadata. Controllers declare schemas; they do not instantiate pipes. Parameters
without schemas and custom auth/context decorators pass through unchanged.
Supplying a non-Zod schema is a server configuration error.

Invalid input produces HTTP 400 with `code: "VALIDATION_ERROR"` and structured
Zod issue paths, codes, and messages. Parsed output reaches the handler, including
explicit transforms and asynchronous refinements. Unexpected schema exceptions
propagate as server errors. Strict objects reject unknown keys. Query schemas
must explicitly define any transport conversion. Response parsing remains opt-in.

Signup requires an email, a nonblank password of at least eight characters,
and a nonblank name and phone. Login accepts any nonempty password, including
legacy credentials shorter than the signup minimum. Profile patches preserve
optional/nullable fields and reject keys outside the update contract.

Generic helpers accept schemas, so concrete contracts also have runtime validation:

```ts
import { z } from "zod";
import { createListParamsSchema, createPaginatedResponseSchema } from "@repo/types";

const ExampleListQuerySchema = createListParamsSchema({
    relations: ["owner"],
    filter: { name: z.string().optional() },
    orderFields: ["created_at", "count"],
});
type ExampleListQuery = z.infer<typeof ExampleListQuerySchema>;

const ExampleListResponseSchema = createPaginatedResponseSchema(
    z.strictObject({ items: z.array(ExampleSchema) }),
);
```

The existing generic types (`ApiError`, `ApiResponse`, and
`PaginatedResponse`) are inferred from these factories and remain available.
