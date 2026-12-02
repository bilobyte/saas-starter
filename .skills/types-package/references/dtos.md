# Domain DTOs

Keep an entity and its create and update DTOs together in `packages/types/src/dtos/<domain>/<entity>.ts`. Use kebab-case for filenames such as `user-profile.ts`.

- Pair `<Entity>Dto` with `<Entity>DtoSchema`. Apply the same rule to `Create<Entity>Dto` and `Update<Entity>Dto`.
- Derive mutation schemas with `pick`, `omit`, `extend`, or `partial` according to the fields each operation accepts. See the [organization DTOs](../../../packages/types/src/dtos/organization/organization.ts) for naming and composition.
- Make fetchable relations optional. Omission represents a relation that was not loaded. An empty array represents a loaded collection with no members.
- Services in `packages/modules` use DTOs for domain inputs and outputs. Keep HTTP query, payload, and response types in the adapter layer. Preserve SDK-owned Supabase user and session types and existing internal request context types.
