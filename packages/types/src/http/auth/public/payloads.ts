import { z } from "zod";
import { LoginInputSchema, SignupInputSchema } from "../common/payloads";

export const PublicSignupInputSchema = SignupInputSchema;
export type PublicSignupInput = z.infer<typeof PublicSignupInputSchema>;

export const PublicLoginInputSchema = LoginInputSchema;
export type PublicLoginInput = z.infer<typeof PublicLoginInputSchema>;
