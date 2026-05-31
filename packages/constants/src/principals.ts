/** distinguish credential classes */
export const PRINCIPALS = {
    USER_SESSION: "user_session",
    API_KEY: "api_key",
    SYSTEM: "system",
    ANONYMOUS: "anonymous",
} as const;