export interface AdminLocationMembershipDto {
    location_id: string;
    user_id: string;
    created_at: string;
}

export interface CreateAdminLocationMembershipDto {
    location_id: string;
    user_id: string;
}

export interface DeleteAdminLocationMembershipDto {
    location_id: string;
    user_id: string;
}