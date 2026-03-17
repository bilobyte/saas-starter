"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

interface LastVisitedRouteTrackerProps {
    storageKey: string;
    children: React.ReactNode;
}

export function LastVisitedRouteTracker({ storageKey, children }: LastVisitedRouteTrackerProps) {
    const pathname = usePathname();

    useEffect(() => {
        if (pathname) {
            localStorage.setItem(storageKey, pathname);
        }
    }, [pathname, storageKey]);

    return <>{children}</>;
}
