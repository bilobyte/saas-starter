import { z } from "zod";
import { IsoDateTimeStringSchema } from "../common";

export const UserProfileDtoSchema = z.strictObject({
    user_id: z.string(),
    email: z.email(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    display_name: z.string().nullable(),
    phone: z.string().nullable(),
    avatar_url: z.string().nullable(),
    created_at: IsoDateTimeStringSchema,
    updated_at: IsoDateTimeStringSchema,
});
export type UserProfileDto = z.infer<typeof UserProfileDtoSchema>;

export const CreateUserProfileDtoSchema = UserProfileDtoSchema.omit({
    created_at: true,
    updated_at: true,
}).partial({
    last_name: true,
    display_name: true,
    phone: true,
    avatar_url: true,
}).extend({
    first_name: z.string(),
});
export type CreateUserProfileDto = z.infer<typeof CreateUserProfileDtoSchema>;

export const UpdateUserProfileDtoSchema = UserProfileDtoSchema.omit({
    user_id: true,
    email: true,
    created_at: true,
    updated_at: true,
}).partial();
export type UpdateUserProfileDto = z.infer<typeof UpdateUserProfileDtoSchema>;
