"use server";

import { makeApiRequest } from "@/lib/api-client";
import type { AdminUserProfileResponse } from "@starter/types";

export async function getMyProfile() {
    return makeApiRequest<AdminUserProfileResponse>({
        method: "GET",
        path: "/admin/profiles/me",
    });
}