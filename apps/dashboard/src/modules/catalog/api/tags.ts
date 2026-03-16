"use server";

import { makeApiRequest } from "@/lib/api-client";
import type {
    AdminTagListResponse,
    AdminTagResponse,
    TagCreateInput,
    TagUpdateInput,
} from "@starter/types";

export async function listTags() {
    return makeApiRequest<AdminTagListResponse>({
        method: "GET",
        path: "/admin/catalog/tags",
    });
}

export async function getTag(id: string) {
    return makeApiRequest<AdminTagResponse>({
        method: "GET",
        path: `/admin/catalog/tags/${id}`,
    });
}

export async function createTag(input: TagCreateInput) {
    return makeApiRequest<AdminTagResponse>({
        method: "POST",
        path: "/admin/catalog/tags",
        data: input,
    });
}

export async function updateTag(id: string, input: TagUpdateInput) {
    return makeApiRequest<AdminTagResponse>({
        method: "PATCH",
        path: `/admin/catalog/tags/${id}`,
        data: input,
    });
}

export async function deleteTag(id: string) {
    return makeApiRequest<void>({
        method: "DELETE",
        path: `/admin/catalog/tags/${id}`,
    });
}
