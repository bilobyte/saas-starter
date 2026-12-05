# Repositories

Keep persistence and query composition in `repositories/<domain>.repo.ts`.
Split complex list or count queries into `<domain>.read-repo.ts` when they warrant a separate read model.

Extend `Repository` and run queries through `this.tx`. The database scope helpers instantiate each repository with the active `TxClient`.

Use Drizzle tables from `@repo/database`. Define domain-specific persistence commands under the domain’s `types/` folder as needed. Throw `RepositoryError` when a mutation requires a returned row and the database returns none.

## Method ownership

Place a method according to the responsibility it implements.

- A repository reads and writes data for its domain. It can join related tables to answer a query about that domain.
- A service applies business rules, decides which operations a use case requires, and coordinates them.
- When a step belongs to another domain, inject that domain’s service into the service coordinating the use case and call it there. Repositories never inject or call domain services. Add missing behavior in the domain that owns it.

## Query options

Use `<domain>/types/<domain>.query.ts` when a read takes a group of options. Include only the filters, sort choices, or pagination that the operation supports. Use `NormalizedPaginationParams` for normalized pagination and make it required only when the operation requires it. A lookup such as `getById(id)` can keep its scalar parameter.

Reuse the same options type when the service and repository accept the same inputs. Pass the service context and identifiers that establish the scope of the read separately. The API channel parses HTTP parameters into domain options, and the repository translates those options into Drizzle queries.

## Module-local type naming

- Define repository-composed types in `<domain>/types/<domain>.models.ts`. Use `*ReadModel` for shapes that combine relations, joined rows, grouped children, denormalized fields, or other data prepared for service mappers.
- When a query returns a full base row, prefer extending its imported row type with the relations or computed fields the query adds. For a projection or aggregate, model the fields the query actually returns.
- Never use `*View` for module read shapes because it can refer to a UI view or a database view.
- Reserve `*Row`, `*Insert`, and `*Update` for database table primitives imported from `@repo/database`.
- Reserve `*Dto` for service inputs and outputs imported from `@repo/types`.

### Example

Suppose a location query returns a location and its related location type. In `location/types/location.models.ts`, extend the location row with the relation.

```ts
export type LocationRowReadModel = LocationRow & {
    locationType: LocationTypeRow;
};
```

Here, `LocationRow` and `LocationTypeRow` are table row types from the example domain. Given both rows, the repository can assemble its result in this shape.

```ts
const result: LocationRowReadModel = { ...location, locationType };
```
