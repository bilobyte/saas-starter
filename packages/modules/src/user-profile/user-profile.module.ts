import { Module } from '@nestjs/common';
import { UserProfileRepo } from './user-profile.repo';
import { UserProfileService } from './user-profile.service';

@Module({
    providers: [
        UserProfileRepo,
        UserProfileService,
    ],
    exports: [
        UserProfileService,
    ],
})
export class UserProfileModule { }