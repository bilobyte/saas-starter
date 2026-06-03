import { TxClient } from "../database";

export abstract class Repository {
    constructor(protected readonly tx: TxClient) { }
}

export type RepositoryConstructor<TRepo> = new (tx: TxClient) => TRepo;

export type RepositoryDefinitionMap = Record<
    string,
    RepositoryConstructor<Repository>
>;

export type RepositoriesFrom<TDefs extends RepositoryDefinitionMap> = {
    [K in keyof TDefs]: InstanceType<TDefs[K]>;
};
