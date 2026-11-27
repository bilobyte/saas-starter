import { Body, Controller, Post } from "@nestjs/common";
import { CHANNELS } from "@repo/constants/channels";
import { AdminLoginInput, AdminLoginInputSchema, AdminLoginResponse } from "@repo/types";
import { Public } from "@/request/decorators/public.decorator";
import { UseChannel } from "@/request/decorators/channel.decorator";
import { AdminAuthService } from "./admin-auth.service";

@UseChannel(CHANNELS.ADMIN)
@Controller('admin/auth')
export class AdminAuthController {
    constructor(private readonly authService: AdminAuthService) { }

    @Public()
    @Post('login')
    async login(@Body({ schema: AdminLoginInputSchema }) body: AdminLoginInput): Promise<AdminLoginResponse> {
        return await this.authService.login({
            email: body.email,
            password: body.password
        });
    }
}
