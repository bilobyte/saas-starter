import { Module } from '@nestjs/common';

@Module({
    imports: [],
})
export class MobileModule { }

// MVP channel decision:
// Mobile app should reuse public/admin channels to avoid duplicate business endpoints.
// Keep mobile channel minimal until a mobile-specific transport need appears post-MVP.
