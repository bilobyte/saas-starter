import { z } from "zod";
import { UserProfileDtoSchema } from "../../../dtos/user/user-profile";

export const UserProfileSchema = UserProfileDtoSchema;
export type UserProfile = z.infer<typeof UserProfileSchema>;
