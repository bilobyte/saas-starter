import { Injectable } from "@nestjs/common";
import { DatabaseService } from "@starter/modules";
import { AdminLocationMembershipInsert, AdminLocationMembershipRow, adminLocationMembershipTable } from "@starter/database";
import { eq, and, sql } from "@starter/database";

@Injectable()
export class AdminLocationMembershipRepo {
    constructor(private readonly database: DatabaseService) { }

    private get db() { return this.database.getDb() }

    /** adds user to location membership */
    async create(input: AdminLocationMembershipInsert): Promise<AdminLocationMembershipRow> {
        const [row] = await this.db.insert(adminLocationMembershipTable)
            .values(input)
            .returning();

        return row;
    }

    async findByLocationAndUser(locationId: string, userId: string): Promise<AdminLocationMembershipRow | null> {
        const [row] = await this.db.select()
            .from(adminLocationMembershipTable)
            .where(and(
                eq(adminLocationMembershipTable.location_id, locationId),
                eq(adminLocationMembershipTable.user_id, userId)
            ));

        return row || null;
    }

    async listByLocation(locationId: string): Promise<AdminLocationMembershipRow[]> {
        const rows = await this.db.select()
            .from(adminLocationMembershipTable)
            .where(eq(adminLocationMembershipTable.location_id, locationId));

        return rows;
    }

    async listByUser(userId: string): Promise<AdminLocationMembershipRow[]> {
        const rows = await this.db.select()
            .from(adminLocationMembershipTable)
            .where(eq(adminLocationMembershipTable.user_id, userId));

        return rows;
    }

    /** revokes access to location */
    async delete(locationId: string, userId: string): Promise<void> {
        await this.db.delete(adminLocationMembershipTable)
            .where(and(
                eq(adminLocationMembershipTable.location_id, locationId),
                eq(adminLocationMembershipTable.user_id, userId)
            ));
    }

    async hasLocationMembership(args: {
        userId: string;
        locationId: string;
    }): Promise<boolean> {
        const result = await this.db.execute<{ has_membership: boolean }>(sql`
            select access.has_admin_location_membership(
                ${args.userId}::uuid,
                ${args.locationId}::uuid
            ) as has_membership
        `);

        return Boolean(result[0]?.has_membership);
    }
}
