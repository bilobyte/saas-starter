import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserProfileDto, UpdateUserProfileDto, UserProfileDto } from '@repo/types';
import { toUserProfileDto } from './mappers';
import { DatabaseService } from '@/database';
import { ServiceContext } from '@/types';
import { UserProfileRepository } from './user-profile.repo';

@Injectable()
export class UserProfileService {
    constructor(private readonly database: DatabaseService) { }

    async create(ctx: ServiceContext, input: CreateUserProfileDto): Promise<UserProfileDto> {
        return this.database.useScope(ctx, { UserProfileRepository }, async ({ repos }) => {
            const row = await repos.UserProfileRepository.create(input);
            return toUserProfileDto(row);
        });
    }

    async createUnscoped(input: CreateUserProfileDto): Promise<UserProfileDto> {
        return this.database.useUnscoped({ UserProfileRepository }, async ({ repos }) => {
            const row = await repos.UserProfileRepository.create(input);
            return toUserProfileDto(row);
        });
    }

    async getById(ctx: ServiceContext, userId: string): Promise<UserProfileDto> {
        return this.database.useScope(ctx, { UserProfileRepository }, async ({ repos }) => {
            const row = await repos.UserProfileRepository.findById(userId);
            if (!row) throw new NotFoundException('User profile not found');
            return toUserProfileDto(row);
        });
    }

    async update(ctx: ServiceContext, userId: string, input: UpdateUserProfileDto): Promise<UserProfileDto> {
        return this.database.useScope(ctx, { UserProfileRepository }, async ({ repos }) => {
            const row = await repos.UserProfileRepository.update(userId, {
                avatar_url: input.avatar_url,
                display_name: input.display_name,
                phone: input.phone,
                first_name: input.first_name ?? undefined,
                last_name: input.last_name,
            });
            return toUserProfileDto(row);
        });
    }

    async list(ctx: ServiceContext): Promise<UserProfileDto[]> {
        return this.database.useScope(ctx, { UserProfileRepository }, async ({ repos }) => {
            const rows = await repos.UserProfileRepository.list();
            return rows.map(toUserProfileDto);
        });
    }

    async delete(ctx: ServiceContext, userId: string): Promise<void> {
        return this.database.useScope(ctx, { UserProfileRepository }, async ({ repos }) => {
            await repos.UserProfileRepository.delete(userId);
        });
    }

    async deleteUnscoped(userId: string): Promise<void> {
        return this.database.useUnscoped({ UserProfileRepository }, async ({ repos }) => {
            await repos.UserProfileRepository.delete(userId);
        });
    }
}
