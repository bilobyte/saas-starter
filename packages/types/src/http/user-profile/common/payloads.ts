import { z } from "zod";
import { UpdateUserProfileSchema } from "../../../dtos/user/user-profile";

export const UserProfileUpdateInputSchema = UpdateUserProfileSchema;
export type UserProfileUpdateInput = z.infer<typeof UserProfileUpdateInputSchema>;
