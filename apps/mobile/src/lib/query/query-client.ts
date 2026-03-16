import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Mobile defaults: always prefer fresh data; cache is for UX + offline fallback.
            staleTime: 0,
            gcTime: 1000 * 60 * 60 * 24, // 24h
            retry: 1,
            refetchOnReconnect: true,
            refetchOnWindowFocus: false,
        },
    }
});