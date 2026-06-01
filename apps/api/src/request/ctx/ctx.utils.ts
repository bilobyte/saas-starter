import { randomUUID } from "node:crypto";
import { Request } from "express";

export function getRequestIdFromHeader(req: Request): string {
    const requestId = req.headers["x-request-id"];

    if (typeof requestId === "string" && requestId.trim().length > 0) {
        return requestId.trim();
    }

    return randomUUID();
}
