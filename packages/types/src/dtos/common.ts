export type PositionType = string;
/**
 * Entity scope: "organization" = organization-wide, "location" = location-specific
 * Used for catalog entities, media and others
 * @deprecated use ManagedBy instead
*/
export type Scope =
    | "organization"
    | "location"

/**
 * Entity managed by: "organization" = organization-wide, "location" = location-specific
 * Used for catalog entities, product locations and others
*/
export type ManagedBy = "organization" | "location";