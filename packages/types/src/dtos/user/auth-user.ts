import { UserRole } from "@/context";
import { AuthUser as SupabaseAuthUser } from "@supabase/supabase-js";

export type AuthUser = SupabaseAuthUser & {
    app_metadata: {
        roles: UserRole[];
        organization_id: string; // remove if user not bound to an organization
    };
}

export interface CreateAuthUserDto {
    email: string;
    password: string;
    role: UserRole;
    organization_id: string; // remove if user not bound to an organization
    first_name: string;
    last_name?: string | null;
    phone?: string | null;
    avatar_url?: string | null;
    display_name?: string | null;
}
