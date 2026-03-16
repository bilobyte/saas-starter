import { GetParams, ListParams } from "../../common/request";

export type PublicOrderInclude = "*" | "items" | "history";

export interface PublicOrderListParams extends ListParams<PublicOrderInclude> {
    status?: string;
}

export interface PublicOrderGetParams extends GetParams<PublicOrderInclude> { }
