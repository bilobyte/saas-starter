import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";
import { Request } from "express";
import { SupabaseService } from "@starter/modules";
import { SupabaseClient } from "@supabase/supabase-js";

/**
 * AuthN guard - authenticates the user.
 * 
 * 1) Verifies the JWT token
 * 2) Sets the user object on the request
 */
@Injectable()
export class SupabaseAuthnGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly supabaseService: SupabaseService,
    ) { }

    private get authClient() { return this.supabaseService.client.auth }

    async canActivate(ctx: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            ctx.getHandler(),
            ctx.getClass(),
        ]);
        if (isPublic) return true;

        const req = ctx.switchToHttp().getRequest<Request>();
        const auth = req.headers?.authorization as string | undefined;

        if (!auth?.startsWith("Bearer ")) throw new UnauthorizedException("Missing bearer token");
        const access_token = auth.slice("Bearer ".length).trim();

        const { data: { user }, error } = await this.authClient.getUser(access_token)

        if (error || !user) throw new UnauthorizedException("Invalid token");

        const userId = user?.id;
        if (!userId) throw new UnauthorizedException("Invalid token subject");

        req.user = {
            id: userId,
            email: user.email!,
            role: user.app_metadata.role,
        };

        return true;
    }
}

