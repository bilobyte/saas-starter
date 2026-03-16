import { type InferSelectModel, type InferInsertModel } from "drizzle-orm";
import { userProfileTable } from "./user-profile";
import { systemStateTable } from "./system-state";

// ============================================================
// USER PROFILE
// ============================================================

export type UserProfileSelect = InferSelectModel<typeof userProfileTable>;
export type UserProfileRow = UserProfileSelect;
export type UserProfileInsert = InferInsertModel<typeof userProfileTable>;
export type UserProfileUpdate = Partial<UserProfileInsert>;

export type SystemStateSelect = InferSelectModel<typeof systemStateTable>;
export type SystemStateRow = SystemStateSelect;
export type SystemStateInsert = InferInsertModel<typeof systemStateTable>;
export type SystemStateUpdate = Partial<SystemStateInsert>;