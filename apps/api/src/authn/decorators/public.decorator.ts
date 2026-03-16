import { SetMetadata } from "@nestjs/common";

export const IS_PUBLIC_KEY = "isPublic";

/**
 * Mark a route as public - bypasses authentication guards.
 * Use on controller methods or entire controllers.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
