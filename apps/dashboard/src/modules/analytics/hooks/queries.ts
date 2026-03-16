import { useQuery } from "@tanstack/react-query";
import type {
    AdminLocationAnalyticsSummary,
    AdminOrganizationAnalyticsSummary,
} from "@starter/types";
import {
    getLocationAnalyticsSummary,
    getOrganizationAnalyticsSummary,
} from "../api";
import { ANALYTICS_KEYS } from "./keys";

export function useLocationAnalyticsSummary(locationId?: string) {
    return useQuery({
        queryKey: ANALYTICS_KEYS.locationSummary(locationId),
        queryFn: async (): Promise<AdminLocationAnalyticsSummary> => {
            const { data, error } = await getLocationAnalyticsSummary();
            if (error) throw new Error(error.message);
            return data.summary;
        },
        enabled: Boolean(locationId),
    });
}

export function useOrganizationAnalyticsSummary() {
    return useQuery({
        queryKey: ANALYTICS_KEYS.organizationSummary(),
        queryFn: async (): Promise<AdminOrganizationAnalyticsSummary> => {
            const { data, error } = await getOrganizationAnalyticsSummary();
            if (error) throw new Error(error.message);
            return data.summary;
        },
    });
}
