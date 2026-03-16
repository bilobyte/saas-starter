import { Module } from "@nestjs/common";
import { AdminAuthModule } from "../auth/auth.module";
import { AdminAnalyticsController } from "./analytics.controller";

@Module({
    imports: [AdminAuthModule],
    controllers: [AdminAnalyticsController],
})
export class AdminAnalyticsModule { }
