import { AdminRoles, AuthUser } from "@repo/types";

export function getRole(user: AuthUser) {
    return user.app_metadata.role;
}

export function isAdmin(user: AuthUser) {
    return getRole(user) === AdminRoles.ADMIN;
}
