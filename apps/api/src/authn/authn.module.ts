import { Global, Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { SupabaseAuthnGuard } from "./guards/supabase-authn.guard";

@Global()
@Module({
    providers: [
        // Request → SupabaseAuthnGuard → Channel Specific AuthGuard → Controller
        { provide: APP_GUARD, useClass: SupabaseAuthnGuard }
    ],
})
export class AuthnModule { }