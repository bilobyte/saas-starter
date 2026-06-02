import { SupabaseService } from "@/database";
import { UserProfileService } from "@/user-profile";
import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { AdminRoles, CreateUserDto } from "@repo/types";
import { AuthUser, SupabaseClient } from "@supabase/supabase-js";

@Injectable()
export class AuthUserService {
    private readonly authClient: typeof this.client.auth;
    constructor(
        private readonly supabaseService: SupabaseService,
        private readonly userProfileService: UserProfileService,
    ) {
        this.authClient = this.client.auth;
    }

    private get client() { return this.supabaseService.client }

    async signInWithPassword(input: { email: string; password: string; }) {
        return await this.authClient.signInWithPassword(input);
    }

    async create(input: CreateUserDto): Promise<AuthUser> {
        let user_id: string | null = null;
        try {
            const { data: authData, error: authError } = await this.authClient.admin.createUser({
                email: input.email,
                password: input.password,
                email_confirm: true,
                user_metadata: {
                    display_name: input.display_name,
                },
                app_metadata: {
                    role: input.role,
                },
            });

            if (authError) {
                throw new Error(authError?.message || "Failed to create user");
            }

            if (!authData.user) {
                throw new Error("Failed to create user");
            }

            user_id = authData.user?.id!;

            await this.userProfileService.createUnscoped({
                user_id,
                email: input.email,
                first_name: input.first_name,
                display_name: input.display_name,
                last_name: input.last_name,
                phone: input.phone,
                avatar_url: input.avatar_url,
            });

            return authData.user;
        } catch (error) {
            // rollback
            user_id && await this.delete(user_id);
            user_id && await this.userProfileService.deleteUnscoped(user_id);
            throw new InternalServerErrorException('Failed to create user', error as Error);
        }
    }

    async createAdmin(input: { email: string; password: string; displayName?: string; }): Promise<AuthUser> {
        const user = await this.create(
            {
                email: input.email,
                password: input.password,
                role: AdminRoles.ADMIN,
                display_name: input.displayName,
                first_name: "Admin",
            }
        )

        return user;
    }

    async delete(id: string) {
        return await this.authClient.admin.deleteUser(id);
    }

    /** what about find the auth.user?  */
    async findById(id: string) {
        return this.authClient.admin.getUserById(id);
    }
}
