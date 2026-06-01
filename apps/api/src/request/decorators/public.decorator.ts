import { AllowAuthProviders } from "./allow-auth-providers.decorator";

export const Public = () => AllowAuthProviders("public");
