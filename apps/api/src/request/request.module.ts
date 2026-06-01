import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { RequestAuthModule } from "./auth/auth.module";
import { RequestContextMiddleware } from "./middleware";
import { RequestGuard } from "./request.guard";

@Module({
    imports: [
        RequestAuthModule,
    ],
    providers: [
        { provide: APP_GUARD, useClass: RequestGuard },
    ],
})
export class RequestModule implements NestModule {
    configure(consumer: MiddlewareConsumer): void {
        consumer.apply(RequestContextMiddleware).forRoutes("*");
    }
}
