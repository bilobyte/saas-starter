# HTTP contracts

Put contracts for the default API channel in `packages/types/src/http/<domain>/api/`. Use a separate channel folder for channel-specific operations. Introduce a domain-level `common/` when multiple channels share a contract. Prefer unprefixed names unless channel variants need distinguishing.

| File | Contracts |
| --- | --- |
| `entities.ts` | Export the client-facing `<Entity>Schema` and inferred `<Entity>`. Alias `<Entity>DtoSchema` when the shapes match. |
| `payloads.ts` | Define request bodies as `<Entity>CreateInputSchema` and `<Entity>UpdateInputSchema`. Reuse the matching create and update DTO schemas. |
| `queries.ts` | Define `<Entity>GetSchema` with `createGetParamsSchema` and `<Entity>ListSchema` with `createListParamsSchema`. Export the inferred types as `<Entity>Get` and `<Entity>List`. |
| `responses.ts` | Build `<Entity>ResponseSchema` and `<Entity>ListResponseSchema` from the HTTP entity. Use the shared pagination helper for paginated responses. |

The route path supplies the resource ID. Query schemas describe supported query options. When get and list support the same includes, pass both factories one `as const` list of relation names. The [request helpers](../../../packages/types/src/http/common/request.ts) include examples of filters, ordering, and pagination.

Export the contracts through the channel's `index.ts`. For a concrete entity and response pairing, see the starter's [user-profile entity](../../../packages/types/src/http/user-profile/admin/entities.ts) and [response](../../../packages/types/src/http/user-profile/admin/responses.ts). Shared client wrappers such as `ApiResponse` and `ApiError` live in the [response helpers](../../../packages/types/src/http/common/response.ts).

In NestJS controllers, pass input schemas to `@Body({ schema })` or `@Query({ schema })` for validation by the global `ZodValidationPipe`.
