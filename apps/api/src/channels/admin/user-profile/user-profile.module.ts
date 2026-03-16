import { Module } from '@nestjs/common';
import { UserProfileModule } from '@starter/modules';
import { AdminUserProfileController } from './user-profile.controller';

@Module({
    imports: [
        UserProfileModule,
    ],
    controllers: [
        AdminUserProfileController,
    ],
    exports: [
    ],
})
export class AdminUserProfileModule { }
