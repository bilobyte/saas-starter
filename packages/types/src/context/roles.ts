import { z } from "zod";
import { USER_ROLES } from "@repo/constants/user-roles";

export const UserRoleSchema = z.enum(USER_ROLES);
export type UserRole = z.infer<typeof UserRoleSchema>;
