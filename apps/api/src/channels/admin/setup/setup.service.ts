import { ConflictException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { AuthUserService, LocationService } from '@starter/modules';
import type { InitializeInput, InitializeErrorCode, InitializeResponse } from '@starter/types';
import { SystemStateRepo } from './system-state.repo';

@Injectable()
export class SetupService {
    private readonly logger = new Logger(SetupService.name);

    constructor(
        private readonly locationService: LocationService,
        private readonly authUserService: AuthUserService,
        private readonly systemStateRepo: SystemStateRepo,
    ) { }

    /** 
     * Atomic initialization flow with manual rollback:
     * 1. Create Auth Owner
     * 2. Create Organization (skip this step)
     * 3. Create Location
     * 4. Mark system as initialized
     * 5. Sign in the new user
     */
    async initialize(input: InitializeInput): Promise<InitializeResponse> {
        const initialized = await this.isInitialized();
        if (initialized) {
            throw new ConflictException({ code: 'ALREADY_INITIALIZED' satisfies InitializeErrorCode });
        }

        const { user: userInput, organization: orgInput, location: locationInput } = input;

        // Track created resources for rollback
        let ownerUserId: string | null = null;
        let organizationId: string | null = null;
        let locationId: string | null = null;

        try {
            const owner = await this.authUserService.createOwner({
                email: userInput.email,
                password: userInput.password,
                displayName: userInput.displayName,
            });
            ownerUserId = owner.id;

            // 3. Create first location
            const location = await this.locationService.create(locationInput);
            locationId = location.id;

            // 4. Mark system as initialized
            await this.systemStateRepo.markInitialized();

            // 5. Sign in the new user to get session tokens
            const { data: sessionData, error: sessionError } = await this.authUserService.signInWithPassword({
                email: userInput.email,
                password: userInput.password
            });

            if (sessionError || !sessionData.session) {
                console.log("sessionError", sessionError);
                throw new InternalServerErrorException('User created but failed to sign in');
            }

            return sessionData;
        } catch (error) {
            this.logger.warn('Initialization failed, rolling back...');
            await this.rollback(ownerUserId, organizationId, locationId);
            throw error;
        }
    }

    /**
     * Rollback created resources in reverse order.
     * Silently logs errors to avoid masking the original error.
     */
    private async rollback(
        ownerUserId: string | null,
        organizationId: string | null,
        locationId: string | null
    ): Promise<void> {
        // Rollback in reverse order of creation

        // 3. Delete location
        if (locationId) {
            try {
                await this.locationService.delete(locationId);
                this.logger.log(`Rolled back location: ${locationId}`);
            } catch (e) {
                this.logger.error(`Failed to rollback location ${locationId}: ${e}`);
            }
        }

        // 2. Delete organization
        if (organizationId) {
            try {
                // should not delete at all. next time just upsert
                // await this.orgService.delete(organizationId);
                this.logger.log(`Rolled back organization: ${organizationId}`);
            } catch (e) {
                this.logger.error(`Failed to rollback organization ${organizationId}: ${e}`);
            }
        }

        // 1. Delete auth user (this also cascades to user_profile via FK)
        if (ownerUserId) {
            try {
                await this.authUserService.delete(ownerUserId);
                this.logger.log(`Rolled back auth user: ${ownerUserId}`);
            } catch (e) {
                this.logger.error(`Failed to rollback auth user ${ownerUserId}: ${e}`);
            }
        }
    }

    async isInitialized(): Promise<boolean> {
        return this.systemStateRepo.isInitialized();
    }
}