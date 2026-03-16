"use server";

import { makeApiRequest } from "@/lib/api-client";
import { AdminUserProfileResponse, AdminUserProfileUpdateInput } from "@starter/types";

export async function updateMyProfile(input: AdminUserProfileUpdateInput) {
    return makeApiRequest<AdminUserProfileResponse>({
        method: "PATCH",
        path: "/admin/profiles/me",
        data: input,
    });
}
