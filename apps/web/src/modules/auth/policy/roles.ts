import { AuthUser } from "@supabase/supabase-js";

const ADMIN_ROLE = "admin";

export function getRoles(user: AuthUser): string[] {
    const metadata = user.app_metadata;
    const roles = metadata.roles;

    if (Array.isArray(roles)) {
        return roles.filter((role): role is string => typeof role === "string");
    }

    return typeof metadata.role === "string" ? [metadata.role] : [];
}

export function isAdmin(user: AuthUser) {
    return getRoles(user).includes(ADMIN_ROLE);
}
