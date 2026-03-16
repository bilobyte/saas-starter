import { Injectable } from '@nestjs/common';
import { DatabaseService } from '@/database';
import { UserProfileRow, UserProfileUpdate, userProfileTable, eq } from '@starter/database';
import { RepositoryError } from '@/common/repository-error';
import { CreateUserProfileDto } from '@starter/types';

@Injectable()
export class UserProfileRepo {
    constructor(private readonly database: DatabaseService) { }

    private get db() { return this.database.getDb() }

    async create(input: CreateUserProfileDto): Promise<UserProfileRow> {
        const [profile] = await this.db.insert(userProfileTable)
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
        const profile = await this.db.query.userProfileTable.findFirst({
            where: eq(userProfileTable.user_id, userId)
        });
        return profile || null;
    }

    async update(userId: string, input: UserProfileUpdate): Promise<UserProfileRow> {
        const [profile] = await this.db.update(userProfileTable)
            .set(input)
            .where(eq(userProfileTable.user_id, userId))
            .returning();

        if (!profile) {
            throw new RepositoryError({ message: "Failed to update user profile" });
        }
        return profile;
    }

    /** todo: implement. Wont ever do this except with filtering */
    async list(): Promise<UserProfileRow[]> {
        return this.db.query.userProfileTable.findMany();
    }

    async delete(userId: string): Promise<void> {
        await this.db.delete(userProfileTable).where(eq(userProfileTable.user_id, userId));
    }
}
