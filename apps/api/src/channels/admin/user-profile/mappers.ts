import { AdminUserProfile, UserProfileDto } from "@starter/types";

export function toAdminUserProfile(profile: UserProfileDto): AdminUserProfile {
    return {
        user_id: profile.user_id,
        email: profile.email,
        display_name: profile.display_name,
        first_name: profile.first_name,
        last_name: profile.last_name,
        phone: profile.phone,
        avatar_url: profile.avatar_url,
        created_at: profile.created_at,
        updated_at: profile.updated_at,
    };
}