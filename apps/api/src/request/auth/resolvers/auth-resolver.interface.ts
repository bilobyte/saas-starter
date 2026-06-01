import { AuthContext, AuthProvider } from "@repo/types";
import { Request } from "express";

export interface AuthResolver {
    provider: Exclude<AuthProvider, "public">;
    canResolve(req: Request): boolean;
    resolve(req: Request): Promise<AuthContext>;
}
