import { type InferSelectModel, type InferInsertModel } from "drizzle-orm";
import { organizationsTable } from "./organization";
import { locationsTable } from "./location";

// ============================================================
// ORGANIZATION
// ============================================================

export type OrganizationSelect = InferSelectModel<typeof organizationsTable>;
export type OrganizationRow = OrganizationSelect;
export type OrganizationInsert = InferInsertModel<typeof organizationsTable>;
export type OrganizationUpdate = Partial<OrganizationInsert>;

// ============================================================
// LOCATION
// ============================================================

export type LocationSelect = InferSelectModel<typeof locationsTable>;
export type LocationRow = LocationSelect;
export type LocationInsert = InferInsertModel<typeof locationsTable>;
export type LocationUpdate = Partial<LocationInsert>;