import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
    UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Request } from "express";
import { requireLocationIdFromHeaders } from "@/authn/utils";
import { AdminLocationMembershipService } from "../../access/membership.service";
import { IS_PUBLIC_KEY } from "@/authn/decorators/public.decorator";

@Injectable()
export class AdminGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly membershipService: AdminLocationMembershipService,
    ) { }

    async canActivate(ctx: ExecutionContext): Promise<boolean> {
        // Check @Public() decorator
        const isPublic = this.reflector.get<boolean>(IS_PUBLIC_KEY, ctx.getHandler());
        if (isPublic) return true;

        const req = ctx.switchToHttp().getRequest<Request>();

        // Require authenticated user (should be set by global SupabaseAuthnGuard)
        const userId: string | undefined = req.user?.id;
        if (!userId) throw new UnauthorizedException("Not authenticated");

        // Require X-Location-Id header
        const locationId = requireLocationIdFromHeaders(req.headers);

        // Check user has access to this location
        const hasAccess = await this.membershipService.hasUserAccessToLocation({
            userId,
            locationId,
        });

        if (!hasAccess) {
            throw new ForbiddenException("User has no membership for this location");
        }

        return true;
    }
}