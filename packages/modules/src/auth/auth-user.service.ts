import { SupabaseService } from "../database";
import { UserProfileService } from "../user-profile";
import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { AuthUser, CreateAuthUserDto } from "@repo/types";
import type { ServiceContext } from "../types";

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

    async create(ctx: ServiceContext, input: CreateAuthUserDto): Promise<AuthUser> {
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
                    roles: [input.role],
                    organization_id: input.organization_id
                } satisfies AuthUser["app_metadata"],
            });

            if (authError) {
                throw new Error(authError?.message || "Failed to create user");
            }

            if (!authData.user) {
                throw new Error("Failed to create user");
            }

            user_id = authData.user?.id!;

            await this.userProfileService.create(ctx, {
                user_id,
                email: input.email,
                first_name: input.first_name,
                display_name: input.display_name,
                last_name: input.last_name,
                phone: input.phone,
                avatar_url: input.avatar_url,
            });

            return authData.user as AuthUser;
        } catch (error) {
            // rollback
            user_id && await this.delete(user_id);
            user_id && await this.userProfileService.delete(ctx, user_id);
            throw new InternalServerErrorException('Failed to create user', error as Error);
        }
    }

    async delete(id: string) {
        return await this.authClient.admin.deleteUser(id);
    }

    /** what about find the auth.user?  */
    async findById(id: string) {
        return this.authClient.admin.getUserById(id);
    }

    // bad: instead query the db directly and get the id and then return from supabase
    async findByEmail(email: string): Promise<AuthUser | null> {
        const { data, error } = await this.authClient.admin.listUsers();

        if (error) {
            throw new InternalServerErrorException(error.message);
        }

        const normalizedEmail = email.toLowerCase();
        const user = data.users.find((candidate) => candidate.email?.toLowerCase() === normalizedEmail);

        return user ? user as AuthUser : null;
    }

}
