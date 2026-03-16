import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { Request } from "express";
import { isOwner } from "../auth.utils";

@Injectable()
export class OwnerGuard implements CanActivate {
    canActivate(ctx: ExecutionContext): boolean {
        const req = ctx.switchToHttp().getRequest<Request>();

        if (!req.user) {
            throw new UnauthorizedException("Not authenticated");
        }

        if (!isOwner(req.user)) {
            throw new ForbiddenException("Only owners can access this resource");
        }

        return true;
    }
}
