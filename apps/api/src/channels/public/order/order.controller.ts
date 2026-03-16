import { Controller } from "@nestjs/common";

// Legacy stale surface. Keep controller path stable until public order is migrated.
@Controller("public/orders")
export class PublicOrderController {}
