import { UserRole } from "./roles";

export type PrincipalType =
    | "user-session"
    | "api-key"
    | "system"
    | "anonymous";

export interface UserSessionPrincipal {
    type: "user-session";
    id: string;
    email?: string;
    roles: UserRole[];
    organizationId: string;
}

export interface ApiKeyPrincipal {
    type: "api-key";
    id: string;
    scopes: string[];
    organizationId: string;
}

export interface AnonymousPrincipal {
    type: "anonymous";
}

export type PrincipalContext =
    | UserSessionPrincipal
    | ApiKeyPrincipal
    | AnonymousPrincipal;
