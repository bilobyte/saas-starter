import { Controller } from "@nestjs/common";

// Legacy stale surface. Keep controller path stable until order is migrated.
@Controller("admin/orders")
export class AdminOrderController {}
