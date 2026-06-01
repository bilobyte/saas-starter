import { Injectable, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";
import { getRequestIdFromHeader } from "./ctx/ctx.utils";

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
    use(req: Request, _res: Response, next: NextFunction): void {
        req.context = {
            meta: {
                requestId: getRequestIdFromHeader(req),
                timestamp: new Date().toISOString(),
            },
        };

        next();
    }
}
