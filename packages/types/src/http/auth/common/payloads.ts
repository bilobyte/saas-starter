import { z } from "zod";

// If you add social login in future you may change the schema as follow:
// EmailPassLoginInputSchema
// SocialLoginInputSchema
// Just an assumption

export const LoginInputSchema = z.strictObject({
    email: z.email(),
    password: z.string().min(1),
});
export type LoginInput = z.infer<typeof LoginInputSchema>;

export const SignupInputSchema = LoginInputSchema.extend({
    password: z.string().min(8).refine(value => value.trim().length > 0, {
        error: "Password must not be blank",
    }),
    name: z.string().trim().min(1),
    phone: z.string().trim().min(1),
});
export type SignupInput = z.infer<typeof SignupInputSchema>;
