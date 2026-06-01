import { Controller, Get, Body, Param, Patch } from '@nestjs/common';
import { CHANNELS } from '@repo/constants/channels';
import { AdminUserProfileResponse, AdminUserProfileUpdateInput, UserSessionPrincipal } from '@repo/types';
import { CurrentUser } from '@/request/decorators/current-user.decorator';
import { ServiceCtx } from '@/request/decorators/service-ctx.decorator';
import { UseChannel } from '@/request/decorators/channel.decorator';
import { toAdminUserProfile } from './mappers';
import { ServiceContext, UserProfileService } from '@repo/modules';

@UseChannel(CHANNELS.ADMIN)
@Controller('admin/profiles')
export class AdminUserProfileController {
    constructor(
        private readonly userProfileService: UserProfileService,
    ) { }

    @Get('me')
    async getMyProfile(
        @ServiceCtx() _ctx: ServiceContext,
        @CurrentUser() user: UserSessionPrincipal,
    ): Promise<AdminUserProfileResponse> {
        const profile = await this.userProfileService.getById(user.id);
        return {
            profile: toAdminUserProfile(profile),
        };
    }

    @Patch('me')
    async updateMyProfile(
        @ServiceCtx() _ctx: ServiceContext,
        @CurrentUser() user: UserSessionPrincipal,
        @Body() input: AdminUserProfileUpdateInput,
    ): Promise<AdminUserProfileResponse> {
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
