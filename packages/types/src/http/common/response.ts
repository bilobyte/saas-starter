export type BaseApiErrorCode =
    // auth
    | "INVALID_CREDENTIALS"
    | "UNAUTHENTICATED"
    // authorization
    | "ACCESS_DENIED"
    | "ROLE_NOT_ALLOWED"
    | "SURFACE_NOT_ALLOWED"
    // generic
    | "VALIDATION_ERROR"
    | "NOT_FOUND"
    | "ALREADY_EXISTS"
    | "CONFLICT"
    | "RATE_LIMITED"
    | "INTERNAL_ERROR"
    | "NETWORK_ERROR"
    | (string & {})

export type ApiError<Code extends BaseApiErrorCode = BaseApiErrorCode, Details = unknown> = {
    status: number;
    code: Code;
    message?: string;
    requestId?: string;
    details?: Details;
}

// the server will not return this shape. This is for the clients to shape the response.
// This is used in api-client.ts in web and mobile
// So there is no need to use this again somewhere
export type ApiResponse<Success, Code extends BaseApiErrorCode = BaseApiErrorCode, Details = unknown> = {
    /** @deprecated use error instead */
    ok: true;
    data: Success;
    error?: never;
} | {
    /** @deprecated use error instead */
    ok: false;
    data?: never;
    error: ApiError<Code, Details>;
}

// PAGINATION

export type PaginatedResponse<T> = {
    total: number;
    offset: number;
    limit: number;
} & T;
