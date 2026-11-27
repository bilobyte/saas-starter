import { z } from "zod";
import { AdminUserProfileSchema } from "./entities";

export const AdminUserProfileResponseSchema = z.strictObject({
    profile: AdminUserProfileSchema,
});
export type AdminUserProfileResponse = z.infer<typeof AdminUserProfileResponseSchema>;
