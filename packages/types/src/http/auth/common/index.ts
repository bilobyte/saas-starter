export * from "./payloads";

import { AuthUser } from "@/dtos";
import { Session } from "@supabase/supabase-js";

export type LoginSuccess = {
    user: AuthUser;
    session: Session;
};

export type LoginErrorCode =
    | "INVALID_CREDENTIALS"
    | "ACCESS_DENIED"
    | "MEMBERSHIP_INACTIVE"
    | "MEMBERSHIP_NOT_FOUND"
    | "RATE_LIMITED"
    | "INTERNAL_ERROR";
