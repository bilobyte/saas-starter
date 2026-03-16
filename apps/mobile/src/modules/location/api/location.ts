import { makeApiRequest } from "@/lib/api-client";
import { PublicLocationsListResponse } from "@starter/types";

/**
 * Get all available locations
 */
export async function listLocations() {
    return makeApiRequest<PublicLocationsListResponse>({
        method: "GET",
        path: "/public/locations",
    });
}
