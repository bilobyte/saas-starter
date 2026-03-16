export type AdminRole = "owner" | "location_manager";

export const AdminRoles = {
    OWNER: "owner",
    LOCATION_MANAGER: "location_manager",
} as Record<Uppercase<AdminRole>, AdminRole>;

export interface UserProfileDto {
    user_id: string;

    email: string;
    first_name: string | null;
    last_name: string | null;
    display_name: string | null;

    phone: string | null;
    avatar_url: string | null;

    created_at: string;
    updated_at: string;
}

export interface CreateUserProfileDto {
    user_id: string;
    email: string;
    first_name: string;
    last_name?: string | null;
    display_name?: string | null;
    phone?: string | null;
    avatar_url?: string | null;
}

export interface UpdateUserProfileDto {
    display_name?: string | null;
    phone?: string | null;
    avatar_url?: string | null;
    first_name?: string | null;
    last_name?: string | null;
}

export interface CreateUserDto {
    email: string;
    password: string;
    /** 
     * In this system, a user without a role can do nothing except being a customer
     * roles: 
     * - owner
     * - location_manager
     * - customer
     */
    role: string;
    first_name: string;
    last_name?: string | null;
    phone?: string | null;
    avatar_url?: string | null;
    display_name?: string | null;
}