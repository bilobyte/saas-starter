import { z } from "zod";

/**
 * Accepts an optional `include` array containing only the supplied relation names.
 *
 * @example
 * // create schema
 * const entityRelationParamsSchema = createRelationParamsSchema(["relation1", "relation2"]);
 * // infer type
 * type EntityRelationParams = z.infer<typeof entityRelationParamsSchema>;
 * // parse
 * entityRelationParamsSchema.parse({ include: ["relation1"] });
 */
export function createRelationParamsSchema<const TRelations extends readonly string[]>(relations: TRelations) {
    return z.strictObject({
        include: z.array(z.enum(relations)).optional(),
    });
}

/**
 * Accepts an optional order from the supplied fields.
 * Prefix a field with `-` to request descending order.
 *
 * @example
 * // create schema
 * const entityOrderParamsSchema = createOrderParamsSchema(["column1", "column2"]);
 * // infer type
 * type EntityOrderParams = z.infer<typeof entityOrderParamsSchema>;
 * // parse
 * entityOrderParamsSchema.parse({ order: "-column1" });
 */
export function createOrderParamsSchema<TOrder extends string>(fields: readonly TOrder[]) {
    const descending = fields.map(field => `-${field}` as const);
    return z.strictObject({
        order: z.enum([...fields, ...descending]).optional(),
    });
}

/**
 * Pass the fields allowed inside `filter`. Unknown filter keys are rejected.
 * Omit the shape to allow only `withDeleted`.
 *
 * @example
 * // create schema
 * const userFilterParamsSchema = createFilterParamsSchema({ email: z.email() });
 * // infer type
 * type UserFilterParams = z.infer<typeof userFilterParamsSchema>;
 * // parse
 * const input: UserFilterParams = {
 *  filter: { email: "max@example.com" },
 *  withDeleted: true
 * }
 * userFilterParamsSchema.parse(input);
 */
export function createFilterParamsSchema<TFilter extends z.ZodRawShape = never>(filter?: TFilter) {
    type FilterObject = ReturnType<typeof z.strictObject<TFilter>>;
    const filterSchema = (filter ? z.strictObject(filter) : z.never()) as z.ZodType<
        TFilter extends never ? never : z.output<FilterObject>,
        TFilter extends never ? never : z.input<FilterObject>
    >;

    return z.strictObject({
        filter: filterSchema.optional(),
        withDeleted: z.boolean().optional(),
    });
}


/**
 * Parses optional pagination fields as nonnegative integers.
 * @example
 * PaginationParamsSchema.parse({ pagination: { offset: 20, limit: 20 } });
 */
const PaginationParamsSchema = z.strictObject({
    pagination: z.strictObject({
        limit: z.number().int().nonnegative().optional(),
        offset: z.number().int().nonnegative().optional(),
        defaultLimit: z.number().int().nonnegative().optional(),
        maxLimit: z.number().int().nonnegative().optional(),
    }).optional(),
});
export type PaginationParams = z.infer<typeof PaginationParamsSchema>;

/**
 * Supports pagination and withDeleted by default. Supply options to allow
 * specific relations, filter fields, or order fields. Each filter field takes a Zod schema.
 * @example
 * const UserListSchema = createListParamsSchema({ filter: { active: z.boolean() }, orderFields: ["count"] });
 * type UserList = z.infer<typeof UserListSchema>;
 * UserListSchema.decode({ filter: { active: true }, order: "-count" });
 * createListParamsSchema().parse({ pagination: { limit: 20 } });
 */
export function createListParamsSchema<
    const TRelations extends Parameters<typeof createRelationParamsSchema>[0] = [],
    TFilter extends NonNullable<Parameters<typeof createFilterParamsSchema>[0]> = never,
    const TOrderFields extends Parameters<typeof createOrderParamsSchema>[0] = [],
>({
    relations,
    filter,
    orderFields,
}: {
    relations?: TRelations;
    filter?: TFilter;
    orderFields?: TOrderFields;
} = {}) {
    return z.strictObject({
        ...createRelationParamsSchema(relations ?? []).shape,
        ...PaginationParamsSchema.shape,
        ...createFilterParamsSchema(filter).shape,
        ...createOrderParamsSchema<TOrderFields[number]>(orderFields ?? []).shape,
    });
}

/**
 * Allows a get query to include any of the configured relations.
 * @example
 * const UserGetSchema = createGetParamsSchema({ relations: ["profile"] });
 * type UserGet = z.infer<typeof UserGetSchema>;
 * UserGetSchema.decode({ include: ["profile"] });
 */
export function createGetParamsSchema<
    const TRelations extends Parameters<typeof createRelationParamsSchema>[0] = [],
>({ relations }: { relations?: TRelations } = {}) {
    return createRelationParamsSchema(relations ?? []);
}
