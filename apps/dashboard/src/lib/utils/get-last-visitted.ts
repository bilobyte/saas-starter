export function getLastVisitedRoute(key: string, fallback: string) {
    if (typeof window === "undefined") {
        return fallback;
    }
    return localStorage.getItem(key) || fallback;
}