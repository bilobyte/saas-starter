import { Controller } from "@nestjs/common";

// Legacy stale surface. Keep controller path stable until customer/order is migrated.
@Controller("admin/customers")
export class AdminCustomerController {}
