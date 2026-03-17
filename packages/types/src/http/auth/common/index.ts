export * from "./payloads";

import { AuthUser, Session } from "@supabase/supabase-js";

export { AuthUser };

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
