import { Injectable, UnauthorizedException } from "@nestjs/common";
import { AuthContext, AuthProvider } from "@repo/types";
import { Request } from "express";
import { ApiKeyResolver } from "./resolvers/api-key.resolver";
import { AuthResolver } from "./resolvers/auth-resolver.interface";
import { UserSessionResolver } from "./resolvers/user-session.resolver";

@Injectable()
export class AuthResolverService {
    private readonly resolvers: AuthResolver[];

    constructor(
        private readonly userSessionResolver: UserSessionResolver,
        private readonly apiKeyResolver: ApiKeyResolver,
    ) {
        this.resolvers = [
            // this.apiKeyResolver, // UNCONFIGURED
            this.userSessionResolver,
        ];
    }

    async resolve(
        req: Request,
        allowedProviders?: Exclude<AuthProvider, "public">[],
    ): Promise<AuthContext> {
        const eligibleResolvers = allowedProviders?.length
            ? this.resolvers.filter((resolver) => allowedProviders.includes(resolver.provider))
            : this.resolvers;
        const matchingResolvers = eligibleResolvers.filter((resolver) => resolver.canResolve(req));

        if (matchingResolvers.length === 0) {
            throw new UnauthorizedException("No authentication provided");
        }

        if (matchingResolvers.length > 1) {
            throw new UnauthorizedException("Ambiguous authentication headers");
        }

        return matchingResolvers[0]!.resolve(req);
    }
}
