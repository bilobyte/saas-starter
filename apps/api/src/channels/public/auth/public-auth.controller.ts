import { Body, Controller, Post } from "@nestjs/common";
import { Public } from "@/authn/decorators/public.decorator";
import {
    PublicAuthResponse,
    PublicLoginInput,
    PublicSignupInput,
} from "@starter/types";
import { PublicAuthService } from "./public-auth.service";

@Public()
@Controller("auth")
export class PublicAuthController {
    constructor(private readonly authService: PublicAuthService) { }

    @Post("signup")
    async signup(@Body() body: PublicSignupInput): Promise<PublicAuthResponse> {
        return this.authService.signup(body);
    }

    @Post("login")
    async login(@Body() body: PublicLoginInput): Promise<PublicAuthResponse> {
        return this.authService.login(body);
    }
}
