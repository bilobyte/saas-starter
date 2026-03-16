import { Global, Module } from "@nestjs/common";
import { AdminLocationMembershipService } from "./membership.service";
import { AdminLocationMembershipRepo } from "./membership.repo";

/**
 * AdminAccessModule - Global module for admin access/authorization services.
 * 
 * Marked @Global() so AdminGuard can resolve AdminLocationMembershipService
 * without requiring explicit imports in every admin sub-module.
 */
@Global()
@Module({
    providers: [
        AdminLocationMembershipService,
        AdminLocationMembershipRepo,
    ],
    exports: [
        AdminLocationMembershipService,
    ],
})
export class AdminAccessModule { }