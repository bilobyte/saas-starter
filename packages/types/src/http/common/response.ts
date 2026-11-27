import { z } from "zod";

const KnownApiErrorCodeSchema = z.enum([
    "INVALID_CREDENTIALS",
    "UNAUTHENTICATED",
    "ACCESS_DENIED",
    "ROLE_NOT_ALLOWED",
    "SURFACE_NOT_ALLOWED",
    "VALIDATION_ERROR",
    "NOT_FOUND",
    "ALREADY_EXISTS",
    "CONFLICT",
    "RATE_LIMITED",
    "INTERNAL_ERROR",
    "NETWORK_ERROR",
]);

// Allow domain-specific error codes alongside the built-in ones.
const BaseApiErrorCodeSchema = z.union([KnownApiErrorCodeSchema, z.string()]);
export type BaseApiErrorCode = z.infer<typeof BaseApiErrorCodeSchema>;

/**
 * Builds an API error schema from schemas for its required `code` and optional `details`.
 * @example
 * const error = createApiErrorSchema(z.literal("NOT_FOUND"), z.strictObject({ id: z.string() }));
 * error.parse({ status: 404, code: "NOT_FOUND", details: { id: "123" } });
 */
export function createApiErrorSchema<TCode extends z.ZodType<string>, TDetails extends z.ZodType>(
    code: TCode,
    details: TDetails,
) {
    return z.strictObject({
        status: z.number().int(),
        code,
        message: z.string().optional(),
        requestId: z.string().optional(),
        details: details.optional(),
    });
}
export type ApiError<Code extends BaseApiErrorCode = BaseApiErrorCode, Details = unknown> = z.infer<
    ReturnType<typeof createApiErrorSchema<z.ZodType<Code>, z.ZodType<Details>>>
>;

/**
 * Builds the client result wrapper from success payload, error code, and error details schemas.
 * @example
 * const result = createApiResponseSchema(z.string(), z.literal("NOT_FOUND"), z.unknown());
 * result.parse({ data: "hello" });
 * result.parse({ error: { status: 404, code: "NOT_FOUND" } });
 */
export function createApiResponseSchema<
    TSuccess extends z.ZodType,
    TCode extends z.ZodType<string>,
    TDetails extends z.ZodType,
>(success: TSuccess, code: TCode, details: TDetails) {
    return z.union([
        z.strictObject({ data: success, error: z.never().optional() }),
        z.strictObject({ data: z.never().optional(), error: createApiErrorSchema(code, details) }),
    ]);
}
export type ApiResponse<Success, Code extends BaseApiErrorCode = BaseApiErrorCode, Details = unknown> = z.infer<
    ReturnType<typeof createApiResponseSchema<z.ZodType<Success>, z.ZodType<Code>, z.ZodType<Details>>>
>;

const PaginationResponseSchema = z.strictObject({
    total: z.number().int().nonnegative(),
    offset: z.number().int().nonnegative(),
    limit: z.number().int().nonnegative(),
});
/**
 * Adds required `total`, `offset`, and `limit` fields alongside the supplied payload fields.
 * @example
 * const page = createPaginatedResponseSchema(z.strictObject({ items: z.array(z.string()) }));
 * page.parse({ items: ["first"], total: 1, offset: 0, limit: 20 });
 */
export function createPaginatedResponseSchema<T extends z.ZodRawShape>(payload: z.ZodObject<T>) {
    return z.strictObject({ ...payload.shape, ...PaginationResponseSchema.shape });
}
export type PaginatedResponse<T> = z.infer<typeof PaginationResponseSchema> & T;
