import type { AuthContext, RequestUser } from "./authn.types";

declare global {
    namespace Express {
        interface Request {
            user?: RequestUser;
            auth?: AuthContext;
        }
    }
}
export { };
