import { type InferSelectModel, type InferInsertModel } from "drizzle-orm";
import { userProfileTable } from "./user-profile";

// ============================================================
// USER PROFILE
// ============================================================

export type UserProfileSelect = InferSelectModel<typeof userProfileTable>;
export type UserProfileRow = UserProfileSelect;
export type UserProfileInsert = InferInsertModel<typeof userProfileTable>;
export type UserProfileUpdate = Partial<UserProfileInsert>;
