import { type InferSelectModel, type InferInsertModel } from "drizzle-orm";
import { organizationsTable } from "./organization";
import { userProfilesTable } from "./user-profile";

// ============================================================
// ORGANIZATION
// ============================================================

export type OrganizationSelect = InferSelectModel<typeof organizationsTable>;
export type OrganizationRow = OrganizationSelect;
export type OrganizationInsert = InferInsertModel<typeof organizationsTable>;
export type OrganizationUpdate = Partial<OrganizationInsert>;

// ============================================================
// USER PROFILE
// ============================================================

export type UserProfileSelect = InferSelectModel<typeof userProfilesTable>;
export type UserProfileRow = UserProfileSelect;
export type UserProfileInsert = InferInsertModel<typeof userProfilesTable>;
export type UserProfileUpdate = Partial<UserProfileInsert>;
