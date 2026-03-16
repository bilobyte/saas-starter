"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    LocationCreateInput,
    LocationUpdateInput,
    AdminLocationsListResponse,
    AdminLocationResponse,
} from "@starter/types";

export async function listLocations() {
    return makeApiRequest<AdminLocationsListResponse>({
        method: 'GET',
        path: '/admin/locations'
    })
}

export async function getLocation(locationId: string) {
    return makeApiRequest<AdminLocationResponse>({
        method: 'GET',
        path: `/admin/locations/${locationId}`
    })
}

export async function createLocation(input: LocationCreateInput) {
    return makeApiRequest<AdminLocationResponse, string, LocationCreateInput>({
        method: "POST",
        path: "/admin/locations",
        data: input,
    });
}

export async function updateLocation(locationId: string, input: LocationUpdateInput) {
    return makeApiRequest<AdminLocationResponse, string, LocationUpdateInput>({
        method: "PATCH",
        path: `/admin/locations/${locationId}`,
        data: input,
    });
}
