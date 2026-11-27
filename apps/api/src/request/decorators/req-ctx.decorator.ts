import { createParamDecorator, ExecutionContext, InternalServerErrorException } from "@nestjs/common";
import { RequestContext } from "@repo/types";
import { Request } from "express";

export const ReqCtx = createParamDecorator(
    (_data: unknown, ctx: ExecutionContext): RequestContext => {
        const req = ctx.switchToHttp().getRequest<Request>();

        if (!req.context) {
            throw new InternalServerErrorException("Request context is not available");
        }

        return req.context;
    },
);
