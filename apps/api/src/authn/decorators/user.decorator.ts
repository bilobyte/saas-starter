import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { Request } from "express";
import { RequestUser } from "../types/authn.types";

/**
 * Parameter decorator to extract the authenticated user from the request.
 * Must be used on routes protected by SupabaseAuthnGuard.
 * 
 * @example
 * @Get('profile')
 * getProfile(@ReqUser() user: AuthUserType) {
 *   return this.userService.findById(user.id);
 * }
 */
export const ReqUser = createParamDecorator(
    (_data: unknown, ctx: ExecutionContext): RequestUser => {
        const request = ctx.switchToHttp().getRequest<Request>();
        return request.user!;
    },
);

/**
 * @deprecated use ReqUser instead
 */
export const AuthUserDec = ReqUser;