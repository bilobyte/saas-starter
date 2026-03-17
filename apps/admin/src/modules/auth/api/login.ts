"use server"

import { makeApiRequest } from "@/lib/api-client";
import { AdminLoginInput, AdminLoginResponse } from "@repo/types";

export async function loginAction(input: AdminLoginInput) {
    return makeApiRequest<AdminLoginResponse>({
        method: "POST",
        path: "/admin/auth/login",
        data: input,
    });
}