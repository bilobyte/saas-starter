import { Body, Controller, Post } from "@nestjs/common";
import { CHANNELS } from "@repo/constants/channels";
import { Public } from "@/request/decorators/public.decorator";
import { UseChannel } from "@/request/decorators/channel.decorator";
import {
    PublicAuthResponse,
    PublicLoginInputSchema,
    PublicSignupInputSchema,
    PublicLoginInput,
    PublicSignupInput,
} from "@repo/types";
import { PublicAuthService } from "./public-auth.service";

@Public()
@UseChannel(CHANNELS.PUBLIC)
@Controller("auth")
export class PublicAuthController {
    constructor(private readonly authService: PublicAuthService) { }

    @Post("signup")
    async signup(@Body({ schema: PublicSignupInputSchema }) body: PublicSignupInput): Promise<PublicAuthResponse> {
        return this.authService.signup(body);
    }

    @Post("login")
    async login(@Body({ schema: PublicLoginInputSchema }) body: PublicLoginInput): Promise<PublicAuthResponse> {
        return this.authService.login(body);
    }
}
