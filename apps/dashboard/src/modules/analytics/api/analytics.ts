"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminLocationAnalyticsSummaryResponse,
    AdminOrganizationAnalyticsSummaryResponse,
} from "@starter/types";

export async function getLocationAnalyticsSummary() {
    return makeApiRequest<AdminLocationAnalyticsSummaryResponse>({
        method: "GET",
        path: "/admin/analytics/location/summary",
    });
}

export async function getOrganizationAnalyticsSummary() {
    return makeApiRequest<AdminOrganizationAnalyticsSummaryResponse>({
        method: "GET",
        path: "/admin/analytics/organization/summary",
    });
}
