import { Controller } from "@nestjs/common";

// Legacy stale surface. Keep controller path stable until public checkout is migrated.
@Controller("public/checkout")
export class PublicCheckoutController {}
