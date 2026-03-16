export interface NormalizePaginationParamsInput {
    limit?: unknown;
    offset?: unknown;
    defaultLimit?: number;
    maxLimit?: number;
}

export interface NormalizedPaginationParams {
    limit: number;
    offset: number;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 200;

function toNonNegativeInt(value: unknown, fallback: number): number {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.max(0, Math.trunc(parsed));
}

export function normalizePaginationParams(
    input: NormalizePaginationParamsInput
): NormalizedPaginationParams {
    const defaultLimit = toNonNegativeInt(input.defaultLimit, DEFAULT_LIMIT);
    const maxLimit = Math.max(1, toNonNegativeInt(input.maxLimit, MAX_LIMIT));
    const limit = Math.min(toNonNegativeInt(input.limit, defaultLimit), maxLimit);
    const offset = toNonNegativeInt(input.offset, 0);

    return { limit, offset };
}
