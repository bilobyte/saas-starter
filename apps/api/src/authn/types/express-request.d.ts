import type { RequestUser } from "./authn.types";

declare global {
    namespace Express {
        interface Request {
            user?: RequestUser;
        }
    }
}
export { };
