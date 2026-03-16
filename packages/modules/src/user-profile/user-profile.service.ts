import { Injectable, NotFoundException } from '@nestjs/common';
import { UserProfileRepo } from './user-profile.repo';
import { CreateUserProfileDto, UpdateUserProfileDto, UserProfileDto } from '@starter/types';
import { toUserProfileDto } from './mappers';

@Injectable()
export class UserProfileService {
    constructor(private readonly userProfileRepo: UserProfileRepo) { }

    async create(input: CreateUserProfileDto): Promise<UserProfileDto> {
        const row = await this.userProfileRepo.create(input);
        return toUserProfileDto(row);
    }

    async getById(userId: string): Promise<UserProfileDto> {
        const row = await this.userProfileRepo.findById(userId);
        if (!row) throw new NotFoundException('User profile not found');
        return toUserProfileDto(row);
    }

    async update(userId: string, input: UpdateUserProfileDto): Promise<UserProfileDto> {
        const row = await this.userProfileRepo.update(userId, {
            avatar_url: input.avatar_url,
            display_name: input.display_name,
            phone: input.phone,
            first_name: input.first_name ?? undefined,
            last_name: input.last_name,
        });
        return toUserProfileDto(row);
    }

    async list(): Promise<UserProfileDto[]> {
        const rows = await this.userProfileRepo.list();
        return rows.map(toUserProfileDto);
    }

    async delete(userId: string): Promise<void> {
        await this.userProfileRepo.delete(userId);
    }
}