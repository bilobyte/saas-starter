import { DatabaseService } from "@/database";
import { Injectable } from "@nestjs/common";
import { TagRow, TagInsert, TagUpdate, tagsTable } from "@starter/database";
import { eq, and, asc } from "drizzle-orm";
import { RepositoryError } from "@/common/repository-error";

@Injectable()
export class TagRepository {
    constructor(private readonly database: DatabaseService) { }

    private get db() { return this.database.getDb() }

    async list(): Promise<TagRow[]> {
        const rows = await this.db.select()
            .from(tagsTable)
            .orderBy(asc(tagsTable.name));
        return rows;
    }

    async listSystemTags(): Promise<TagRow[]> {
        const rows = await this.db.select()
            .from(tagsTable)
            .where(eq(tagsTable.is_system, true))
            .orderBy(asc(tagsTable.name));
        return rows;
    }

    async getById(id: string): Promise<TagRow | null> {
        const [row] = await this.db.select()
            .from(tagsTable)
            .where(eq(tagsTable.id, id));
        return row || null;
    }

    async getByKey(key: string): Promise<TagRow | null> {
        const [row] = await this.db.select()
            .from(tagsTable)
            .where(eq(tagsTable.key, key));
        return row || null;
    }

    async create(input: TagInsert): Promise<TagRow> {
        const [row] = await this.db.insert(tagsTable)
            .values(input)
            .returning();
        return row;
    }

    async update(id: string, input: TagUpdate): Promise<TagRow> {
        const [row] = await this.db.update(tagsTable)
            .set(input)
            .where(and(eq(tagsTable.id, id), eq(tagsTable.is_system, false)))
            .returning();

        if (!row) throw new RepositoryError({ message: "Tag not found or cannot be updated (is_system)" });
        return row;
    }

    async delete(id: string): Promise<void> {
        const [row] = await this.db.delete(tagsTable)
            .where(and(eq(tagsTable.id, id), eq(tagsTable.is_system, false)))
            .returning();

        if (!row) throw new RepositoryError({ message: "Tag not found or cannot be deleted (is_system)" });
    }
}
