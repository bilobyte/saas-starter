import { Injectable } from "@nestjs/common";
import { DatabaseService } from "../database";
import {
    locationsTable,
    LocationInsert,
    LocationUpdate,
    LocationRow,
    eq
} from "@starter/database";
import { RepositoryError } from "../common/repository-error";

@Injectable()
export class LocationRepo {
    constructor(private readonly database: DatabaseService) { }

    private get db() { return this.database.getDb() }

    async create(input: LocationInsert): Promise<LocationRow> {
        const [location] = await this.db.insert(locationsTable).values(input).returning();

        if (!location) {
            throw new RepositoryError({ message: "Failed to create location" });
        }
        return location;
    }

    async update(id: string, input: LocationUpdate): Promise<LocationRow> {
        const [location] = await this.db.update(locationsTable)
            .set(input)
            .where(eq(locationsTable.id, id))
            .returning();

        if (!location) {
            throw new RepositoryError({ message: "Failed to update location" });
        }
        return location;
    }

    async delete(id: string): Promise<void> {
        await this.db.delete(locationsTable).where(eq(locationsTable.id, id));
    }

    async getById(id: string): Promise<LocationRow | null> {
        const location = await this.db.query.locationsTable.findFirst({
            where: eq(locationsTable.id, id)
        });
        return location || null;
    }

    async list(): Promise<LocationRow[]> {
        return this.db.query.locationsTable.findMany();
    }
}
