export const LOCATION_HEADER_KEY = "x-location-id";
export const STORAGE_KEY_LAST_VISITED_ROUTE_ORG = "starter_last_visited_route_org";
export const STORAGE_KEY_LAST_VISITED_ROUTE_LOC_PREFIX = "starter_last_visited_route_loc_";

export function getStorageKeyLastVisitedRouteLoc(locationId: string) {
    return `${STORAGE_KEY_LAST_VISITED_ROUTE_LOC_PREFIX}${locationId}`;
}