import { z } from "zod";
import { IsoDateTimeStringSchema } from "../common";

export const OrganizationSchema = z.strictObject({
    id: z.string(),
    name: z.string(),
    created_at: IsoDateTimeStringSchema,
    updated_at: IsoDateTimeStringSchema,
});
export type OrganizationDto = z.infer<typeof OrganizationSchema>;

export const CreateOrganizationSchema = OrganizationSchema.pick({ name: true }).extend({
    id: OrganizationSchema.shape.id.optional(),
});
export type CreateOrganizationDto = z.infer<typeof CreateOrganizationSchema>;

export const UpdateOrganizationSchema = CreateOrganizationSchema.omit({ id: true }).partial();
export type UpdateOrganizationDto = z.infer<typeof UpdateOrganizationSchema>;
