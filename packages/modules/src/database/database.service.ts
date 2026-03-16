import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { type Database, createDb, createPostgresClient, PostgresClient } from "@starter/database";

@Injectable()
export class DatabaseService implements OnModuleDestroy {
    private readonly pgClient: PostgresClient;
    private readonly db: Database;

    constructor() {
        const url = process.env.DATABASE_URL;
        if (!url) throw new Error('DATABASE_URL is not set');

        this.pgClient = createPostgresClient(url);
        this.db = createDb(this.pgClient);
    }

    getDb(): Database {
        return this.db;
    }

    getPostgresClient(): PostgresClient {
        return this.pgClient;
    }

    async onModuleDestroy() {
        await this.pgClient.end();
    }
}