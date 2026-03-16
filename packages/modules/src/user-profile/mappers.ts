import { UserProfileRow } from "@starter/database";
import { UserProfileDto } from "@starter/types";

export function toUserProfileDto(row: UserProfileRow): UserProfileDto {
    return {
        user_id: row.user_id,
        display_name: row.display_name,
        first_name: row.first_name,
        last_name: row.last_name,
        email: row.email,
        phone: row.phone,
        avatar_url: row.avatar_url,
        created_at: row.created_at.toISOString(),
        updated_at: row.updated_at?.toISOString() || row.created_at.toISOString(),
    };
}