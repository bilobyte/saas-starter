import { Injectable, UnauthorizedException } from "@nestjs/common";
import { AdminLoginInput, LoginErrorCode, LoginSuccess } from "@starter/types";
import { isLocationManager } from "./auth.utils";
import { AuthUserService } from "@starter/modules";

@Injectable()
export class AdminAuthService {
    constructor(private readonly authUserService: AuthUserService) { }

    async login(input: AdminLoginInput): Promise<LoginSuccess> {
        const { data: session, error } = await this.authUserService.signInWithPassword({
            email: input.email,
            password: input.password
        })

        if (error || !session.user || !session.session) {
            console.log("error", error?.message);
            throw new UnauthorizedException({
                code: "INVALID_CREDENTIALS" satisfies LoginErrorCode,
                message: "Invalid email or password",
            });
        }

        if (!isLocationManager(session.user)) {
            throw new UnauthorizedException({
                code: "INVALID_CREDENTIALS" satisfies LoginErrorCode,
                message: "Invalid email or password",
            });
        }

        return session
    }
}