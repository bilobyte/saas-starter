import type { AdminTag } from "./entities";

export interface AdminTagResponse {
    tag: AdminTag;
}

export interface AdminTagListResponse {
    tags: AdminTag[];
}
