import { Database } from "@starter/database";

export type TxClient = Parameters<Parameters<Database["transaction"]>[0]>[0];
export type DBExecutor = Database | TxClient;