"use server"

import { InitializeInput, InitializeResponse } from "@starter/types";
import { makeApiRequest } from "../../../lib/api-client";

export default async function initialize(input: InitializeInput) {
    return makeApiRequest<InitializeResponse>({
        method: 'POST',
        path: '/admin/setup/initialize',
        data: input
    });
}