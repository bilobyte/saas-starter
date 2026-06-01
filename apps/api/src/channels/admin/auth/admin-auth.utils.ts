import { AdminRoles, UserSessionPrincipal } from "@repo/types";
import { AuthUser } from "@supabase/supabase-js";

export function isAdmin(user: AuthUser | UserSessionPrincipal) {
    if ("app_metadata" in user) {
        return user.app_metadata.role === AdminRoles.ADMIN;
    }

    return user.roles.includes(AdminRoles.ADMIN);
}
