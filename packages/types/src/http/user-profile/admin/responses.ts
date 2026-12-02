import { z } from "zod";
import { UserProfileSchema } from "./entities";

export const AdminUserProfileResponseSchema = z.strictObject({
    profile: UserProfileSchema,
});
export type AdminUserProfileResponse = z.infer<typeof AdminUserProfileResponseSchema>;
