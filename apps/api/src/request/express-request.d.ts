import type { RequestContext } from "@repo/types";

declare global {
    namespace Express {
        interface Request {
            context: RequestContext;
        }
    }
}

export { };
