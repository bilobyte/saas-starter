import { Injectable, UnauthorizedException } from "@nestjs/common";
import { SupabaseService } from "@repo/modules";
import { AuthContext, UserRole } from "@repo/types";
import { Request } from "express";
import { AuthResolver } from "./auth-resolver.interface";

@Injectable()
export class UserSessionResolver implements AuthResolver {
    readonly provider = "user-session" as const;

    constructor(private readonly supabaseService: SupabaseService) { }

    private get authClient() {
        return this.supabaseService.client.auth;
    }

    canResolve(req: Request): boolean {
        return !!req.headers.authorization?.startsWith("Bearer ");
    }

    async resolve(req: Request): Promise<AuthContext> {
        const authorization = req.headers.authorization;

        if (!authorization?.startsWith("Bearer ")) {
            throw new UnauthorizedException("Missing bearer token");
        }

        const accessToken = authorization.slice("Bearer ".length).trim();
        const { data: { user }, error } = await this.authClient.getUser(accessToken);

        if (error || !user?.id) {
            throw new UnauthorizedException("Invalid token");
        }

        const rawRoles = user.app_metadata?.roles ?? user.app_metadata?.role;
        const roles = Array.isArray(rawRoles)
            ? rawRoles as UserRole[]
            : typeof rawRoles === "string"
                ? [rawRoles as UserRole]
                : [];

        return {
            provider: "user-session",
            principal: {
                type: "user-session",
                id: user.id,
                email: user.email ?? undefined,
                roles,
                organizationId: user.app_metadata?.organization_id,
            },
        };
    }
}
