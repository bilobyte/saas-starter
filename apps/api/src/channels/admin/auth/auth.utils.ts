import { RequestUser } from "@/authn/types/authn.types";
import { AdminRoles } from "@starter/types";
import { AuthUser } from "@supabase/supabase-js";

export function isOwner(user: AuthUser | RequestUser) {
    if ("app_metadata" in user) {
        return user.app_metadata.role === AdminRoles.OWNER;
    }
    return user.role === AdminRoles.OWNER;
}

/** a user is admin if he has owner or manager role */
export function isLocationManager(user: AuthUser | RequestUser) {
    if ("app_metadata" in user) {
        return user.app_metadata.role === AdminRoles.LOCATION_MANAGER || isOwner(user);
    }
    return user.role === AdminRoles.LOCATION_MANAGER || isOwner(user);
}