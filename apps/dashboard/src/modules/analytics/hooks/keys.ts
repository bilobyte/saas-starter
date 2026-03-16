export const ANALYTICS_KEYS = {
    all: ["analytics"] as const,
    locationSummary: (locationId?: string) => [...ANALYTICS_KEYS.all, "location-summary", locationId ?? ""] as const,
    organizationSummary: () => [...ANALYTICS_KEYS.all, "organization-summary"] as const,
};
