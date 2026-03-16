import { BadRequestException } from "@nestjs/common";

export const requireLocationIdFromHeaders = (headers: Record<string, any>) => {
    const raw = headers?.["x-location-id"] ?? headers?.["x-location-id".toLowerCase()];
    const locationId = Array.isArray(raw) ? raw[0] : raw;
    if (!locationId || typeof locationId !== "string") {
        throw new BadRequestException("Missing x-location-id header");
    }
    return locationId;
}