import { makeApiRequest } from "@/lib/api-client";
import {
    PublicAuthResponse,
    PublicLoginInput,
    PublicSignupInput,
} from "@starter/types";

export async function login(input: PublicLoginInput) {
    return makeApiRequest<PublicAuthResponse, string, PublicLoginInput>({
        method: "POST",
        path: "/auth/login",
        data: input,
    });
}

export async function signup(input: PublicSignupInput) {
    return makeApiRequest<PublicAuthResponse, string, PublicSignupInput>({
        method: "POST",
        path: "/auth/signup",
        data: input,
    });
}
