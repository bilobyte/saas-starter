import { TxClient } from "../database";
import { AccessScope, RequestContext } from "@repo/types";

export interface ServiceContext {
    request?: RequestContext;
    scope?: AccessScope;
    tx?: TxClient;
}

export type ScopedServiceContext = ServiceContext & {
    scope: AccessScope;
    tx: TxClient;
};
