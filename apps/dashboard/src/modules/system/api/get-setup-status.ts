"use server"

import { SetupStatusResponse } from "@starter/types";
import { makeApiRequest } from "../../../lib/api-client";

export async function getSetupStatus() {
    const result = await makeApiRequest<SetupStatusResponse>({
        method: "GET",
        path: "/admin/setup/status",
    });

    return result
}