import { Injectable, UnauthorizedException } from "@nestjs/common";
import { HEADER_KEY__API_KEY } from "@repo/constants/header-keys";
import { AuthContext } from "@repo/types";
import { Request } from "express";
import { AuthResolver } from "./auth-resolver.interface";

@Injectable()
export class ApiKeyResolver implements AuthResolver {
    readonly provider = "api-key" as const;

    canResolve(req: Request): boolean {
        return typeof req.headers[HEADER_KEY__API_KEY] === "string";
    }

    // UNCONFIGURED
    async resolve(req: Request): Promise<AuthContext> {
        const apiKey = req.headers[HEADER_KEY__API_KEY];

        if (typeof apiKey !== "string" || !apiKey.trim()) {
            throw new UnauthorizedException("Missing API key");
        }

        throw new UnauthorizedException("API key authentication is not configured");
    }
}
