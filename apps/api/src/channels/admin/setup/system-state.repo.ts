import { Injectable } from '@nestjs/common';
import { SystemStateRow, systemStateTable, eq } from '@starter/database';
import { DatabaseService } from '@starter/modules';

export type SystemState = SystemStateRow

@Injectable()
export class SystemStateRepo {
    constructor(private readonly database: DatabaseService) { }

    private get db() { return this.database.getDb() }

    /**
     * Check if the system has been initialized.
     * Returns true if a system_state row exists with initialized_at set.
     */
    async isInitialized(): Promise<boolean> {
        const [row] = await this.db
            .select({ initialized_at: systemStateTable.initialized_at })
            .from(systemStateTable)
            .where(eq(systemStateTable.id, true));

        return row?.initialized_at !== null && row?.initialized_at !== undefined;
    }

    /**
     * Get the current system state.
     */
    async get(): Promise<SystemState | null> {
        const [row] = await this.db
            .select()
            .from(systemStateTable)
            .where(eq(systemStateTable.id, true));

        return row || null;
    }

    /**
     * Mark the system as initialized with the owner and organization.
     * This should only be called once during initial setup.
     */
    async markInitialized(): Promise<SystemState> {
        const [row] = await this.db
            .insert(systemStateTable)
            .values({
                id: true,
                initialized_at: new Date()
            })
            .onConflictDoUpdate({
                target: systemStateTable.id,
                set: { initialized_at: new Date() }
            })
            .returning();

        return row;
    }
}