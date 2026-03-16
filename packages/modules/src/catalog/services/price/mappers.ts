import { toIsoString } from "@/utils/to-iso-string";
import { PriceRow } from "@starter/database";
import { PriceDto } from "@starter/types";

export function toPriceDto(row: PriceRow): PriceDto {
    return {
        id: row.id,
        managed_by: row.managed_by,
        location_id: row.location_id,
        amount: row.amount,
        created_at: toIsoString(row.created_at),
        updated_at: toIsoString(row.updated_at),
    };
}