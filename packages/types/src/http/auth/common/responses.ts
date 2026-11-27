import { z } from "zod";
import type { AuthUser } from "../../../dtos/user/auth-user";
import type { Session } from "@supabase/supabase-js";

// User/session are SDK-owned shapes, kept intact rather than duplicating Supabase schemas.
export type LoginSuccess = {
    user: AuthUser;
    session: Session;
};

export const LoginErrorCodeSchema = z.enum([
    "INVALID_CREDENTIALS",
    "ACCESS_DENIED",
    "MEMBERSHIP_INACTIVE",
    "MEMBERSHIP_NOT_FOUND",
    "RATE_LIMITED",
    "INTERNAL_ERROR",
]);
export type LoginErrorCode = z.infer<typeof LoginErrorCodeSchema>;
