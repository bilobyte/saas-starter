import { PrincipalContext } from "./principals";

export interface AuthContext {
    provider: AuthProvider;
    principal: PrincipalContext;
}

export type AuthProvider =
    | "public"
    | "user-session"
    | "api-key"
