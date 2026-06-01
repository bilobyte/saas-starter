import { Module } from "@nestjs/common";
import { AuthResolverService } from "./auth-resolver.service";
import { ApiKeyResolver } from "./resolvers/api-key.resolver";
import { UserSessionResolver } from "./resolvers/user-session.resolver";

@Module({
    providers: [
        AuthResolverService,
        ApiKeyResolver,
        UserSessionResolver,
    ],
    exports: [
        AuthResolverService,
    ],
})
export class RequestAuthModule { }
