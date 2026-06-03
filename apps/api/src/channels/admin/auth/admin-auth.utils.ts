import { USER_ROLES } from "@repo/constants/user-roles";
import { UserSessionPrincipal } from "@repo/types";
import { AuthUser } from "@supabase/supabase-js";

export function isAdmin(user: AuthUser | UserSessionPrincipal) {
    if ("app_metadata" in user) {
        const roles = user.app_metadata?.roles;

        if (!Array.isArray(roles)) {
            return false;
        }

        return roles.includes(USER_ROLES.ADMIN);
    }

    return user.roles.includes(USER_ROLES.ADMIN);
}
