import { Controller, Get, Post, Body } from '@nestjs/common';
import { SetupService } from './setup.service';
import type { SetupStatus, InitializeInput, InitializeResponse } from '@starter/types';
import { Public } from '@/authn/decorators/public.decorator';

@Controller('admin/setup')
export class SetupController {
    constructor(
        private readonly setupService: SetupService,
    ) { }

    @Public()
    @Get('status')
    async getStatus(): Promise<SetupStatus> {
        const initialized = await this.setupService.isInitialized();
        console.log("initialized", initialized);
        return { initialized };
    }

    @Public()
    @Post('initialize')
    async initialize(@Body() input: InitializeInput): Promise<InitializeResponse> {
        return await this.setupService.initialize(input);
    }
}
