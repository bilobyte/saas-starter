import { BadRequestException, createParamDecorator, ExecutionContext } from "@nestjs/common";
import { Request } from "express";

const LOCATION_HEADER_KEY = "x-location-id";
const LOCATION_QUERY_KEY = "location_id";

/**
 * Use this decorator to get the location id from the request headers.
 * 
 * Example:
 * ```typescript
 * @Get()
 * getItems(@LocationId() locationId: string) {
 *     return this.itemsService.getItems(locationId);
 * }
 * ```
 */
export const LocationId = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest<Request>();

    // 1. Try Headers
    let raw = req.headers[LOCATION_HEADER_KEY];
    let locationId = Array.isArray(raw) ? raw[0] : raw;

    // 2. Try Query Params
    if (!locationId) {
        const queryParam = req.query[LOCATION_QUERY_KEY];
        locationId = Array.isArray(queryParam) ? (queryParam[0] as string) : (queryParam as string);
    }

    if (!locationId || typeof locationId !== "string") {
        throw new BadRequestException("Location ID is required via header 'x-location-id' or query param 'location_id'");
    }

    return locationId;
});

/**
 * Same as LocationId but returns undefined instead of throwing when no location is provided.
 * Use for endpoints that support both location-scoped and global access.
 */
export const OptionalLocationId = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest<Request>();

    let raw = req.headers[LOCATION_HEADER_KEY];
    let locationId = Array.isArray(raw) ? raw[0] : raw;

    if (!locationId) {
        const queryParam = req.query[LOCATION_QUERY_KEY];
        locationId = Array.isArray(queryParam) ? (queryParam[0] as string) : (queryParam as string);
    }

    return locationId && typeof locationId === "string" ? locationId : undefined;
});
