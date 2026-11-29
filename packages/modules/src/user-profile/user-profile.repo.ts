import { Injectable } from '@nestjs/common';
import { UserProfileRow, UserProfileUpdate, userProfilesTable, eq } from '@repo/database';
import { RepositoryError } from '../common/repository-error';
import { Repository } from '../types';
import { UserProfileInsert } from '@repo/database';

@Injectable()
export class UserProfileRepository extends Repository {
    async upsert(input: UserProfileInsert): Promise<UserProfileRow> {
        const [profile] = await this.tx
            .insert(userProfilesTable)
            .values(input)
            .onConflictDoUpdate({
                target: userProfilesTable.user_id,
                set: {
                    email: input.email,
                    first_name: input.first_name,
                    last_name: input.last_name,
                    display_name: input.display_name,
                    phone: input.phone,
                    avatar_url: input.avatar_url,
                },
            })
            .returning();

        if (!profile) {
            throw new RepositoryError({ message: "Failed to upsert user profile" });
        }

        return profile;
    }

    async create(input: UserProfileInsert): Promise<UserProfileRow> {
        const [profile] = await this.tx.insert(userProfilesTable)
            .values({
                user_id: input.user_id,
                email: input.email,
                first_name: input.first_name,
                last_name: input.last_name,
                display_name: input.display_name,
                phone: input.phone,
                avatar_url: input.avatar_url,
            })
            .returning();
        return profile;
    }

    async findById(userId: string): Promise<UserProfileRow | null> {
        const profile = await this.tx.query.userProfilesTable.findFirst({
            where: eq(userProfilesTable.user_id, userId)
        });
        return profile || null;
    }

    async update(userId: string, input: UserProfileUpdate): Promise<UserProfileRow> {
        const [profile] = await this.tx.update(userProfilesTable)
            .set(input)
            .where(eq(userProfilesTable.user_id, userId))
            .returning();

        if (!profile) {
            throw new RepositoryError({ message: "Failed to update user profile" });
        }
        return profile;
    }

    /** todo: implement. Wont ever do this except with filtering */
    async list(): Promise<UserProfileRow[]> {
        return this.tx.query.userProfilesTable.findMany();
    }

    async delete(userId: string): Promise<void> {
        await this.tx.delete(userProfilesTable).where(eq(userProfilesTable.user_id, userId));
    }
}

export { UserProfileRepository as UserProfileRepo };
