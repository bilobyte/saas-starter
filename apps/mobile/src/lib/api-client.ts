import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { ApiError, ApiResponse, BaseApiErrorCode } from "@starter/types";
import { supabase } from "./supabase";

// ============================================================
// CONFIG
// ============================================================

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const LOCATION_HEADER_KEY = "x-location-id";

if (!API_BASE_URL) {
    console.warn("EXPO_PUBLIC_API_URL is not configured");
}

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: { Accept: "application/json" },
});

// ============================================================
// TYPES
// ============================================================

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

interface MakeApiRequestParams<TBody = unknown, TQuery = Record<string, unknown>> {
    method: HttpMethod;
    path: string;
    data?: TBody;
    params?: TQuery;
    headers?: Record<string, string>;
}

// ============================================================
// ERROR HANDLING
// ============================================================

function isServerApiError(data: unknown): data is ApiError {
    return (
        typeof data === "object" &&
        data !== null &&
        "code" in data &&
        "status" in data &&
        typeof (data as ApiError).code === "string" &&
        typeof (data as ApiError).status === "number"
    );
}

export function handleApiError<TCode extends BaseApiErrorCode = BaseApiErrorCode>(
    error: unknown
): ApiError<TCode> {
    // Axios error (HTTP request failed)
    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<unknown>;
        const status = axiosError.response?.status ?? 0;
        const data = axiosError.response?.data;

        // Server returned our structured error format
        if (isServerApiError(data)) {
            return {
                status: data.status,
                code: data.code as TCode,
                message: data.message,
                details: data.details,
                requestId: data.requestId,
            };
        }

        // Server returned some other error shape (legacy or third-party)
        if (typeof data === "object" && data !== null) {
            const legacyData = data as Record<string, unknown>;
            const message = extractErrorMessage(legacyData) ?? axiosError.message;

            return {
                status,
                code: (axiosError.code || "INTERNAL_ERROR") as TCode,
                message,
            };
        }

        // Network error or no response body
        return {
            status,
            code: (status === 0 ? "NETWORK_ERROR" : "INTERNAL_ERROR") as TCode,
            message: axiosError.message ?? "Request failed",
        };
    }

    // Standard JS Error
    if (error instanceof Error) {
        return {
            status: 0,
            code: "INTERNAL_ERROR" as TCode,
            message: error.message,
        };
    }

    // Unknown error type
    return {
        status: 0,
        code: "INTERNAL_ERROR" as TCode,
        message: "An unknown error occurred",
    };
}

/**
 * Extract error message from various legacy error shapes
 */
function extractErrorMessage(data: Record<string, unknown>): string | undefined {
    const candidates = ["message", "error", "reason", "detail"];
    for (const key of candidates) {
        const value = data[key];
        if (typeof value === "string") return value;
        if (Array.isArray(value)) return value.join(", ");
    }
    return undefined;
}

// ============================================================
// AUTH HELPERS
// ============================================================

async function getAccessToken(): Promise<string | null> {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? null;
}

// TODO: Implement location storage for mobile
// For now, locationId must be passed explicitly in headers or params
let currentLocationId: string | null = null;

export function setCurrentLocation(locationId: string | null) {
    currentLocationId = locationId;
}

export function getCurrentLocation(): string | null {
    return currentLocationId;
}

// ============================================================
// API REQUEST
// ============================================================

export async function makeApiRequest<
    TData,
    TErrorCode extends BaseApiErrorCode = BaseApiErrorCode,
    TBody = unknown,
    TQuery = Record<string, unknown>
>({
    method,
    path,
    data,
    params,
    headers: customHeaders,
}: MakeApiRequestParams<TBody, TQuery>): Promise<ApiResponse<TData, TErrorCode>> {
    try {
        const accessToken = await getAccessToken();
        const locationId = currentLocationId;

        const config: AxiosRequestConfig = {
            method,
            url: path,
            data,
            params,
            headers: {
                ...customHeaders,
                ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
                ...(locationId && !customHeaders?.[LOCATION_HEADER_KEY] && {
                    [LOCATION_HEADER_KEY]: locationId
                }),
            },
        };

        const response = await apiClient.request<TData>(config);

        return {
            ok: true,
            data: response.data,
        };
    } catch (error) {
        return {
            ok: false,
            error: handleApiError<TErrorCode>(error),
        };
    }
}
