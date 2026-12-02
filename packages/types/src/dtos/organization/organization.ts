import { z } from "zod";
import { IsoDateTimeStringSchema } from "../common";

export const OrganizationDtoSchema = z.strictObject({
    id: z.string(),
    name: z.string(),
    created_at: IsoDateTimeStringSchema,
    updated_at: IsoDateTimeStringSchema,
});
export type OrganizationDto = z.infer<typeof OrganizationDtoSchema>;

export const CreateOrganizationDtoSchema = OrganizationDtoSchema.pick({ name: true }).extend({
    id: OrganizationDtoSchema.shape.id.optional(),
});
export type CreateOrganizationDto = z.infer<typeof CreateOrganizationDtoSchema>;

export const UpdateOrganizationDtoSchema = CreateOrganizationDtoSchema.omit({ id: true }).partial();
export type UpdateOrganizationDto = z.infer<typeof UpdateOrganizationDtoSchema>;
