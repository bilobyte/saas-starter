import { z } from "zod";
import { LoginInputSchema } from "../common/payloads";

export const AdminLoginInputSchema = LoginInputSchema;
export type AdminLoginInput = z.infer<typeof AdminLoginInputSchema>;
