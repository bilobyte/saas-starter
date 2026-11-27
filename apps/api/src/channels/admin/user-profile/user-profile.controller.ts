import { Controller, Get, Body, Param, Patch } from '@nestjs/common';
import { CHANNELS } from '@repo/constants/channels';
import { AdminUserProfileResponse, AdminUserProfileUpdateInput, AdminUserProfileUpdateInputSchema, UserSessionPrincipal } from '@repo/types';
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
        @ServiceCtx() ctx: ServiceContext,
        @CurrentUser() user: UserSessionPrincipal,
    ): Promise<AdminUserProfileResponse> {
        const profile = await this.userProfileService.getById(ctx, user.id);
        return {
            profile: toAdminUserProfile(profile),
        };
    }

    @Patch('me')
    async updateMyProfile(
        @ServiceCtx() ctx: ServiceContext,
        @CurrentUser() user: UserSessionPrincipal,
        @Body({ schema: AdminUserProfileUpdateInputSchema }) input: AdminUserProfileUpdateInput,
    ): Promise<AdminUserProfileResponse> {
        const profile = await this.userProfileService.update(ctx, user.id, input);
        return {
            profile: toAdminUserProfile(profile),
        };
    }

    @Get(':id')
    async getProfile(
        @ServiceCtx() ctx: ServiceContext,
        @Param('id') id: string,
    ): Promise<AdminUserProfileResponse> {
        const profile = await this.userProfileService.getById(ctx, id);
        return {
            profile: toAdminUserProfile(profile),
        };
    }

    @Patch(':id')
    async updateProfile(
        @ServiceCtx() ctx: ServiceContext,
        @Param('id') id: string,
        @Body({ schema: AdminUserProfileUpdateInputSchema }) input: AdminUserProfileUpdateInput,
    ): Promise<AdminUserProfileResponse> {
        const profile = await this.userProfileService.update(ctx, id, input);
        return {
            profile: toAdminUserProfile(profile),
        };
    }

}
