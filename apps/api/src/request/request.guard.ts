import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { CHANNELS } from "@repo/constants/channels";
import { AuthProvider, Channel } from "@repo/types";
import { Request } from "express";
import { AuthResolverService } from "./auth/auth-resolver.service";
import { ALLOW_AUTH_PROVIDERS_KEY } from "./decorators/allow-auth-providers.decorator";
import { REQUEST_CHANNEL_KEY } from "./decorators/channel.decorator";

@Injectable()
export class RequestGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly authResolver: AuthResolverService,
    ) { }

    async canActivate(ctx: ExecutionContext): Promise<boolean> {
        const req = ctx.switchToHttp().getRequest<Request>();
        const channel = this.reflector.getAllAndOverride<Channel | undefined>(
            REQUEST_CHANNEL_KEY,
            [ctx.getHandler(), ctx.getClass()],
        );
        const allowAuthProviders = this.reflector.getAllAndOverride<AuthProvider[] | undefined>(
            ALLOW_AUTH_PROVIDERS_KEY,
            [ctx.getHandler(), ctx.getClass()],
        );
        const effectiveAuthProviders = this.getEffectiveAuthProviders(channel, allowAuthProviders);
        const allowsPublic = effectiveAuthProviders.includes("public");

        if (allowsPublic) {
            req.context.auth = {
                provider: "public",
                principal: { type: "anonymous" },
            };
        } else {
            req.context.auth = await this.authResolver.resolve(
                req,
                effectiveAuthProviders as Exclude<AuthProvider, "public">[],
            );
        }

        if (channel) {
            req.context.channel = { channel };

            if (!allowsPublic) {
                this.authorizeChannelAccess(req, channel);
            }
        }

        this.resolveScopeFromAuthPrincipal(req);

        return true;
    }

    private authorizeChannelAccess(req: Request, channel: Channel): void {
        const principal = req.context.auth?.principal;

        if (!principal) {
            throw new ForbiddenException("Missing auth context");
        }

        switch (channel) {
            case CHANNELS.ADMIN:
                if (principal.type !== "user-session") {
                    throw new ForbiddenException("Admin channel requires a user session");
                }
                return;
            case CHANNELS.API:
                if (principal.type !== "api-key") {
                    throw new ForbiddenException("API channel requires an API key");
                }
                return;
            case CHANNELS.WEBHOOK:
                throw new ForbiddenException("Webhook channel authentication is not configured");
            case CHANNELS.PUBLIC:
                return;
        }
    }

    private resolveScopeFromAuthPrincipal(req: Request): void {
        const principal = req.context.auth?.principal;

        if (!principal || !("organizationId" in principal)) {
            return;
        }

        req.context.scope = {
            organizationId: principal.organizationId,
        };
    }

    private getEffectiveAuthProviders(
        channel?: Channel,
        routeAllowList?: AuthProvider[],
    ): AuthProvider[] {
        if (routeAllowList?.length) {
            return routeAllowList;
        }

        switch (channel) {
            case CHANNELS.PUBLIC:
                return ["public"];
            case CHANNELS.ADMIN:
                return ["user-session"];
            case CHANNELS.API:
                return ["api-key"];
            case CHANNELS.WEBHOOK:
                return [];
            default:
                return ["user-session", "api-key"];
        }
    }
}
