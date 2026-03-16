import { Controller, Get, Body, Put, Param, Patch } from '@nestjs/common';
import { ReqUser } from '@/authn/decorators/user.decorator';
import { RequestUser } from '@/authn/types/authn.types';
import { AdminUserProfileResponse, AdminUserProfileUpdateInput } from '@starter/types';
import { toAdminUserProfile } from './mappers';
import { UserProfileService } from '@starter/modules';

@Controller('admin/profiles')
export class AdminUserProfileController {
    constructor(
        private readonly userProfileService: UserProfileService,
    ) { }

    @Get('me')
    async getMyProfile(@ReqUser() user: RequestUser): Promise<AdminUserProfileResponse> {
        const profile = await this.userProfileService.getById(user.id);
        return {
            profile: toAdminUserProfile(profile),
        };
    }

    @Patch('me')
    async updateMyProfile(@ReqUser() user: RequestUser, @Body() input: AdminUserProfileUpdateInput): Promise<AdminUserProfileResponse> {
        const profile = await this.userProfileService.update(user.id, input);
        return {
            profile: toAdminUserProfile(profile),
        };
    }

    @Get(':id')
    async getProfile(@Param('id') id: string): Promise<AdminUserProfileResponse> {
        const profile = await this.userProfileService.getById(id);
        return {
            profile: toAdminUserProfile(profile),
        };
    }

    @Patch(':id')
    async updateProfile(@Param('id') id: string, @Body() input: AdminUserProfileUpdateInput): Promise<AdminUserProfileResponse> {
        const profile = await this.userProfileService.update(id, input);
        return {
            profile: toAdminUserProfile(profile),
        };
    }

}