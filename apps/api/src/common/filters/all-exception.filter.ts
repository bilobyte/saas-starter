import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    Logger,
} from "@nestjs/common";
import { Response } from "express";
import type { BaseApiErrorCode, ApiError } from "@starter/types";

const STATUS_TO_CODE: Record<number, BaseApiErrorCode> = {
    400: "VALIDATION_ERROR",
    401: "UNAUTHENTICATED",
    403: "ACCESS_DENIED",
    404: "NOT_FOUND",
    409: "ALREADY_INITIALIZED",
    500: "INTERNAL_ERROR",
};

@Catch()
export class AllExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const res = ctx.getResponse<Response>();

        const { status, code, message, details } = this.parseException(exception);

        // Log server errors
        if (status >= 500) {
            this.logger.error(exception);
        } else if (status >= 400) {
            this.logger.warn(`${code}: ${message}`);
        }

        res.status(status).json({
            ok: false,
            error: {
                status,
                code,
                message,
                ...(details !== undefined && { details }),
            },
        });
    }

    private parseException(exception: unknown): {
        status: number;
        code: BaseApiErrorCode;
        message: string;
        details?: unknown;
    } {
        // 1. NestJS HttpException (BadRequestException, NotFoundException, etc.)
        if (exception instanceof HttpException) {
            const status = exception.getStatus();
            const response = exception.getResponse();
            const payload = typeof response === "object" ? (response as ApiError) : null;

            // ValidationPipe errors come as { message: string[], error: 'Bad Request' }
            const rawMessage = payload?.message ?? exception.message;
            const message = Array.isArray(rawMessage) ? rawMessage.join(", ") : String(rawMessage);

            return {
                status,
                code: payload?.code ?? STATUS_TO_CODE[status] ?? "INTERNAL_ERROR",
                message,
                details: payload?.details,
            };
        }

        // 2. Supabase/Postgres errors (have `code` and `message` properties)
        if (this.isSupabaseError(exception)) {
            const pgCode = exception.code;
            const message = exception.message ?? "Database error";

            // Map common Postgres error codes
            if (pgCode === "23505") {
                return { status: 409, code: "ALREADY_EXISTS", message: "Resource already exists" };
            }
            if (pgCode === "23503") {
                return { status: 400, code: "VALIDATION_ERROR", message: "Referenced resource not found" };
            }
            if (pgCode === "PGRST116") {
                return { status: 404, code: "NOT_FOUND", message };
            }

            return { status: 500, code: "INTERNAL_ERROR", message };
        }

        // 3. Standard Error
        if (exception instanceof Error) {
            return {
                status: 500,
                code: "INTERNAL_ERROR",
                message: exception.message,
            };
        }

        // 4. Unknown
        return {
            status: 500,
            code: "INTERNAL_ERROR",
            message: "An unexpected error occurred",
        };
    }

    private isSupabaseError(err: unknown): err is { code: string; message: string } {
        return (
            typeof err === "object" &&
            err !== null &&
            "code" in err &&
            typeof (err as any).code === "string"
        );
    }
}

