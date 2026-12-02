import { z } from "zod";
import { UpdateUserProfileDtoSchema } from "../../../dtos/user/user-profile";

export const UserProfileUpdateInputSchema = UpdateUserProfileDtoSchema;
export type UserProfileUpdateInput = z.infer<typeof UserProfileUpdateInputSchema>;
