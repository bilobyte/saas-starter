import { toIsoString } from "@/utils/to-iso-string";
import { TagDto } from "@starter/types";
import { TagRow } from "@starter/database";

export function toTagDto(row: TagRow): TagDto {
    return {
        id: row.id,
        is_system: row.is_system,
        name: row.name,
        key: row.key,
        created_at: toIsoString(row.created_at),
        updated_at: toIsoString(row.updated_at),
    };
}