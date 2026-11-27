import { z } from "zod";
import { UserProfileSchema } from "../../../dtos/user/user-profile";

export const AdminUserProfileSchema = UserProfileSchema;
export type AdminUserProfile = z.infer<typeof AdminUserProfileSchema>;
