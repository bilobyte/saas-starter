import { type InferSelectModel, type InferInsertModel } from "drizzle-orm";
import { adminLocationMembershipTable } from "./admin-location-membership";

// ============================================================
// ADMIN LOCATION MEMBERSHIP
// ============================================================

export type AdminLocationMembershipSelect = InferSelectModel<
    typeof adminLocationMembershipTable
>;
export type AdminLocationMembershipRow = AdminLocationMembershipSelect;
export type AdminLocationMembershipInsert = InferInsertModel<
    typeof adminLocationMembershipTable
>;
export type AdminLocationMembershipUpdate = Partial<AdminLocationMembershipInsert>;
