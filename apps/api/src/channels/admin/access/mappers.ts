import { AdminLocationMembershipRow } from "@starter/database";
import { AdminLocationMembershipDto } from "@starter/types";

export function toAdminLocationMembershipDto(row: AdminLocationMembershipRow): AdminLocationMembershipDto {
    return {
        location_id: row.location_id,
        user_id: row.user_id,
        created_at: row.created_at.toISOString()
    }
}