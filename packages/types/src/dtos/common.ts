import { z } from "zod";

export const IsoDateTimeStringSchema = z.iso.datetime({ offset: true });
export const PositionTypeSchema = z.string();
export type PositionType = z.infer<typeof PositionTypeSchema>;
