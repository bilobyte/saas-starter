import { z } from "zod";
import { UserProfileUpdateInputSchema } from "../common";

export const AdminUserProfileUpdateInputSchema = UserProfileUpdateInputSchema;
export type AdminUserProfileUpdateInput = z.infer<typeof AdminUserProfileUpdateInputSchema>;
