import { AuthContext } from "./auth";
import { ChannelContext } from "./channels";
import { AccessScope } from "./access-scope";

export interface RequestContext {
    meta: RequestMeta;
    auth?: AuthContext;
    scope?: AccessScope;
    channel?: ChannelContext;
    customerId?: string;
}

export interface RequestMeta {
    requestId: string;
    timestamp: string;
}