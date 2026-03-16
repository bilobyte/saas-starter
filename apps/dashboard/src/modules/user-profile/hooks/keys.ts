export const PROFILE_KEYS = {
    all: ["user-profile"] as const,
    me: () => [...PROFILE_KEYS.all, "me"] as const,
};
