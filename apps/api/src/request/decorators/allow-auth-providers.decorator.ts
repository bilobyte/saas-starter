import { SetMetadata } from "@nestjs/common";
import { AuthProvider } from "@repo/types";

export const ALLOW_AUTH_PROVIDERS_KEY = "allowAuthProviders" as const;

export const AllowAuthProviders = (...providers: AuthProvider[]) => SetMetadata(ALLOW_AUTH_PROVIDERS_KEY, providers);
