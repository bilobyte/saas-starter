"use server";

import { LOCATION_HEADER_KEY } from "@/lib/constants";
import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminCheckoutSettingsResponse,
    AdminCheckoutSettingsUpdateInput,
} from "@starter/types";

function locationHeader(locationId?: string) {
    if (!locationId) return undefined;

    return {
        [LOCATION_HEADER_KEY]: locationId,
    };
}

export async function getCheckoutSettings(locationId?: string) {
    return makeApiRequest<AdminCheckoutSettingsResponse>({
        method: "GET",
        path: "/admin/orders/checkout-settings",
        headers: locationHeader(locationId),
    });
}

export async function updateCheckoutSettings(
    input: AdminCheckoutSettingsUpdateInput,
    locationId?: string
) {
    return makeApiRequest<AdminCheckoutSettingsResponse, string>({
        method: "PATCH",
        path: "/admin/orders/checkout-settings",
        data: input,
        headers: locationHeader(locationId),
    });
}
