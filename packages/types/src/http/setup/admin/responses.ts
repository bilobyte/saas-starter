import { AdminLoginResponse } from "../../auth/admin/responses";

export type InitializeResponse = AdminLoginResponse

export type InitializeErrorCode =
    | "ALREADY_INITIALIZED"
    | "VALIDATION_ERROR"
    | "USER_CREATION_FAILED"
    | "INTERNAL_ERROR";

export type SetupStatusResponse = {
    initialized: boolean;
};