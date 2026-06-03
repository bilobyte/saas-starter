import { Injectable, InternalServerErrorException, OnModuleDestroy } from "@nestjs/common";
import { type Database, createDb, createPostgresClient, PostgresClient, sql } from "@repo/database";
import { AccessScope } from "@repo/types";
import type { RepositoriesFrom, RepositoryDefinitionMap, ScopedServiceContext, ServiceContext } from "../types";
import { TxClient } from "./types";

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

    async useUnscoped<TRepos extends RepositoryDefinitionMap, TResult>(
        repoDefs: TRepos,
        work: (args: {
            repos: RepositoriesFrom<TRepos>;
            tx: TxClient;
        }) => Promise<TResult>,
    ): Promise<TResult> {
        return this.db.transaction(async (tx) => {
            const repos = this.createRepos(repoDefs, tx);
            return work({ repos, tx });
        });
    }

    async useScope<TRepos extends RepositoryDefinitionMap, TResult>(
        ctx: ServiceContext,
        repoDefs: TRepos,
        work: (args: {
            scopedCtx: ScopedServiceContext;
            repos: RepositoriesFrom<TRepos>;
        }) => Promise<TResult>,
    ): Promise<TResult> {
        if (ctx.tx) {
            const scopedCtx = ctx as ScopedServiceContext;
            const repos = this.createRepos(repoDefs, scopedCtx.tx);
            return work({ scopedCtx, repos });
        }

        const scope = this.requireAccessScope(ctx);

        return this.db.transaction(async (tx) => {
            await this.applyScope(tx, scope);

            const scopedCtx: ScopedServiceContext = {
                request: ctx.request,
                scope,
                tx,
            };
            const repos = this.createRepos(repoDefs, tx);

            return work({ scopedCtx, repos });
        });
    }

    private async applyScope(tx: TxClient, scope: AccessScope): Promise<void> {
        await tx.execute(sql`
            select set_config('app.organization_id', ${scope.organizationId}, true)
        `);
    }

    private createRepos<TDefs extends RepositoryDefinitionMap>(
        repoDefs: TDefs,
        tx: TxClient,
    ): RepositoriesFrom<TDefs> {
        const repos = {} as RepositoriesFrom<TDefs>;

        for (const key of Object.keys(repoDefs) as Array<keyof TDefs>) {
            const Repo = repoDefs[key];
            repos[key] = new Repo(tx) as InstanceType<TDefs[typeof key]>;
        }

        return repos;
    }

    private requireAccessScope(ctx: ServiceContext): AccessScope {
        if (!ctx.scope?.organizationId) {
            throw new InternalServerErrorException("Access scope is required for this database query");
        }

        return ctx.scope;
    }

    async onModuleDestroy() {
        await this.pgClient.end();
    }
}
