import {
    createParamDecorator,
    ExecutionContext,
    UnauthorizedException,
} from "@nestjs/common";
import { UserSessionPrincipal } from "@repo/types";
import { Request } from "express";

export const CurrentUser = createParamDecorator(
    (_data: unknown, ctx: ExecutionContext): UserSessionPrincipal => {
        const req = ctx.switchToHttp().getRequest<Request>();
        const auth = req.context?.auth;

        if (!auth) {
            throw new UnauthorizedException("Missing auth context");
        }

        if (auth.principal.type !== "user-session") {
            throw new UnauthorizedException("Current principal requires a user session token");
        }

        return auth.principal;
    },
);
