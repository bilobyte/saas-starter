import { AdminRoles, AuthUser } from "@starter/types";

export function getRole(user: AuthUser) {
    return user.app_metadata.role;
}

export function isOwner(user: AuthUser) {
    return getRole(user) === AdminRoles.OWNER;
}

export function canManageLocation(user: AuthUser) {
    return [
        AdminRoles.OWNER,
        AdminRoles.LOCATION_MANAGER,
    ].includes(getRole(user));
}