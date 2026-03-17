import { Body, Controller, Post } from "@nestjs/common";
import { Public } from "@/authn/decorators/public.decorator";
import { AdminLoginInput, LoginSuccess } from "@repo/types";
import { AdminAuthService } from "./admin-auth.service";

@Controller('admin/auth')
export class AdminAuthController {
    constructor(private readonly authService: AdminAuthService) { }

    @Public()
    @Post('login')
    async login(@Body() body: AdminLoginInput): Promise<LoginSuccess> {
        return await this.authService.login({
            email: body.email,
            password: body.password
        });
    }
}
