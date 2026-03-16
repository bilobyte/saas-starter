export type AdminRole = "admin" | "member";

export const AdminRoles = {
    ADMIN: "admin",
    MEMBER: "member",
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
     * Platform-level role identifier.
     * Common starter roles:
     * - admin
     * - member
     */
    role: string;
    first_name: string;
    last_name?: string | null;
    phone?: string | null;
    avatar_url?: string | null;
    display_name?: string | null;
}
