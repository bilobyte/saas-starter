import { USER_ROLES } from "@repo/constants/user-roles";

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];