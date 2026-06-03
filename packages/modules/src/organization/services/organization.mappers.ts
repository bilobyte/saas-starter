import { OrganizationRow } from "@repo/database";
import { OrganizationDto } from "@repo/types";

export function toOrganizationDto(row: OrganizationRow): OrganizationDto {
    return {
        id: row.id,
        name: row.name,
        created_at: row.created_at.toISOString(),
        updated_at: row.updated_at.toISOString(),
    };
}
