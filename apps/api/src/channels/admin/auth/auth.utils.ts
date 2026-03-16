import { RequestUser } from "@/authn/types/authn.types";
import { AdminRoles } from "@starter/types";
import { AuthUser } from "@supabase/supabase-js";

export function isAdmin(user: AuthUser | RequestUser) {
    if ("app_metadata" in user) {
        return user.app_metadata.role === AdminRoles.ADMIN;
    }
    return user.role === AdminRoles.ADMIN;
}
