import { z } from "zod";
import { UserRoleSchema } from "../../context/roles";
import type { UserRole } from "../../context/roles";
import type { AuthUser as SupabaseAuthUser } from "@supabase/supabase-js";
import { CreateUserProfileSchema } from "./user-profile";

// Supabase owns the user shape; only the application metadata is specialized here.
export type AuthUser = SupabaseAuthUser & {
    app_metadata: {
        roles: UserRole[];
        organization_id: string;
    };
};

export const CreateAuthUserSchema = CreateUserProfileSchema.omit({ user_id: true }).extend({
    password: z.string().min(8),
    role: UserRoleSchema,
    organization_id: z.string(),
});
export type CreateAuthUserDto = z.infer<typeof CreateAuthUserSchema>;
