import {
    BadRequestException,
    ConflictException,
    Injectable,
    InternalServerErrorException,
    UnauthorizedException,
} from "@nestjs/common";
import { AuthUserService } from "@starter/modules";
import {
    LoginErrorCode,
    PublicAuthResponse,
    PublicLoginInput,
    PublicSignupInput,
} from "@starter/types";

@Injectable()
export class PublicAuthService {
    constructor(private readonly authUserService: AuthUserService) { }

    async signup(input: PublicSignupInput): Promise<PublicAuthResponse> {
        this.validateSignupInput(input);
        const { first_name, last_name } = splitName(input.name);

        try {
            await this.authUserService.create({
                email: input.email,
                password: input.password,
                role: "customer",
                first_name,
                last_name,
                phone: input.phone,
                display_name: input.name,
            });
        } catch (error) {
            const message = toErrorMessage(error);

            if (isDuplicateEmailError(message)) {
                throw new ConflictException({
                    code: "ALREADY_EXISTS",
                    message: "Email already registered",
                });
            }

            if (isValidationError(message)) {
                throw new BadRequestException({
                    code: "VALIDATION_ERROR",
                    message,
                });
            }

            throw new InternalServerErrorException({
                code: "INTERNAL_ERROR",
                message: "Signup failed",
            });
        }

        return this.login({
            email: input.email,
            password: input.password,
        });
    }

    async login(input: PublicLoginInput): Promise<PublicAuthResponse> {
        const { data: session, error } = await this.authUserService.signInWithPassword({
            email: input.email,
            password: input.password,
        });

        if (error || !session.user || !session.session) {
            throw new UnauthorizedException({
                code: "INVALID_CREDENTIALS" satisfies LoginErrorCode,
                message: "Invalid email or password",
            });
        }

        return session;
    }

    private validateSignupInput(input: PublicSignupInput) {
        if (!input.email?.trim() || !input.password?.trim() || !input.name?.trim() || !input.phone?.trim()) {
            throw new BadRequestException({
                code: "VALIDATION_ERROR",
                message: "Missing required fields",
            });
        }

        if (input.password.length < 8) {
            throw new BadRequestException({
                code: "VALIDATION_ERROR",
                message: "Password must be at least 8 characters",
            });
        }
    }
}

function splitName(name: string): { first_name: string; last_name?: string | null } {
    const normalized = name.trim().replace(/\s+/g, " ");
    if (!normalized) {
        return { first_name: "Customer", last_name: null };
    }

    const [first, ...rest] = normalized.split(" ");
    return {
        first_name: first,
        last_name: rest.length > 0 ? rest.join(" ") : null,
    };
}

function toErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    if (typeof error === "object" && error !== null && "message" in error && typeof (error as { message?: unknown }).message === "string") {
        return (error as { message: string }).message;
    }
    return "Unknown signup error";
}

function isDuplicateEmailError(message: string): boolean {
    const normalized = message.toLowerCase();
    return normalized.includes("already registered")
        || normalized.includes("already been registered")
        || normalized.includes("duplicate key")
        || normalized.includes("email_exists")
        || normalized.includes("user already registered");
}

function isValidationError(message: string): boolean {
    const normalized = message.toLowerCase();
    return normalized.includes("invalid")
        || normalized.includes("password")
        || normalized.includes("validation");
}
