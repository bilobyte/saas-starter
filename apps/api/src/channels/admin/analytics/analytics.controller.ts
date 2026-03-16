import { Controller } from "@nestjs/common";

// Legacy stale surface. Keep controller path stable until analytics is migrated.
@Controller("admin/analytics")
export class AdminAnalyticsController {}
