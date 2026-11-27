import { BadRequestException, Injectable, InternalServerErrorException } from "@nestjs/common";
import type { ArgumentMetadata, PipeTransform } from "@nestjs/common";
import { z } from "zod";

@Injectable()
export class ZodValidationPipe implements PipeTransform {
    async transform(value: unknown, { schema, type }: ArgumentMetadata): Promise<unknown> {
        if (!schema || type === "custom") {
            return value;
        }
        if (!(schema instanceof z.ZodType)) {
            throw new InternalServerErrorException("ZodValidationPipe requires a Zod schema");
        }

        const result = await schema.safeParseAsync(value);
        if (!result.success) {
            throw new BadRequestException({
                code: "VALIDATION_ERROR",
                message: "Request validation failed",
                details: result.error.issues.map(issue => ({
                    path: issue.path,
                    code: issue.code,
                    message: issue.message,
                })),
            });
        }
        return result.data;
    }
}
