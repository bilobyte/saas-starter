import { createParamDecorator, ExecutionContext, InternalServerErrorException } from "@nestjs/common";
import { ServiceContext } from "@repo/modules";
import { Request } from "express";

export const ServiceCtx = createParamDecorator(
    (_data: unknown, ctx: ExecutionContext): ServiceContext => {
        const req = ctx.switchToHttp().getRequest<Request>();

        if (!req.context) {
            throw new InternalServerErrorException("Request context is not available");
        }

        return {
            request: req.context,
            scope: req.context.scope,
        };
    },
);
