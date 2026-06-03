import { RepositoryError } from "../../common";
import { Repository } from "../../types";
import { eq, OrganizationInsert, OrganizationRow, OrganizationUpdate, organizationsTable } from "@repo/database";

export class OrganizationRepository extends Repository {
    async upsert(input: OrganizationInsert): Promise<OrganizationRow> {
        const [row] = await this.tx
            .insert(organizationsTable)
            .values(input)
            .onConflictDoUpdate({
                target: organizationsTable.id,
                set: {
                    name: input.name,
                },
            })
            .returning();

        if (!row) {
            throw new RepositoryError({ message: "Failed to upsert organization" });
        }

        return row;
    }

    async findById(id: string): Promise<OrganizationRow | null> {
        const row = await this.tx.query.organizationsTable.findFirst({
            where: eq(organizationsTable.id, id),
        });

        return row ?? null;
    }

    async update(id: string, input: OrganizationUpdate): Promise<OrganizationRow> {
        const [row] = await this.tx
            .update(organizationsTable)
            .set(input)
            .where(eq(organizationsTable.id, id))
            .returning();

        if (!row) {
            throw new RepositoryError({ message: "Failed to update organization" });
        }

        return row;
    }
}
