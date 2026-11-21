"use client";

import React, { createContext, useContext, useMemo, useCallback, useState } from "react";
import { usePathname } from "next/navigation";

export type BreadcrumbItem = { label: string; href?: string };

type BreadcrumbsContextValue = {
    overrides: Record<string, BreadcrumbItem[]>;
    setOverride: (scope: string, items: BreadcrumbItem[]) => void;
    clearOverride: (scope: string) => void;

    labelOverrides: Record<string, string>;
    setLabelOverride: (segment: string, label: string) => void;
    clearLabelOverride: (segment: string) => void;
};

const BreadcrumbsContext = createContext<BreadcrumbsContextValue | null>(null);

export function BreadcrumbsProvider({ children }: { children: React.ReactNode }) {
    const [overrides, setOverrides] = useState<Record<string, BreadcrumbItem[]>>({});
    const [labelOverrides, setLabelOverrides] = useState<Record<string, string>>({});

    const setOverride = useCallback((scope: string, items: BreadcrumbItem[]) => {
        setOverrides((prev) => ({ ...prev, [scope]: items }));
    }, []);

    const clearOverride = useCallback((scope: string) => {
        setOverrides((prev) => {
            const next = { ...prev };
            delete next[scope];
            return next;
        });
    }, []);

    const setLabelOverride = useCallback((segment: string, label: string) => {
        setLabelOverrides((prev) => ({ ...prev, [segment]: label }));
    }, []);

    const clearLabelOverride = useCallback((segment: string) => {
        setLabelOverrides((prev) => {
            const next = { ...prev };
            delete next[segment];
            return next;
        });
    }, []);

    const value = useMemo(() => ({ overrides, setOverride, clearOverride, labelOverrides, setLabelOverride, clearLabelOverride }),
        [overrides, setOverride, clearOverride, labelOverrides, setLabelOverride, clearLabelOverride]);

    return <BreadcrumbsContext.Provider value={value}>{children}</BreadcrumbsContext.Provider>;
}

/** Just for internal use */
export function _useBreadcrumbs() {
    const ctx = useContext(BreadcrumbsContext);
    if (!ctx) throw new Error("_useBreadcrumbs must be used within BreadcrumbsProvider");
    return ctx;
}

// helper hook for scoped override
export function useBreadcrumbOverride(scope: string, items: BreadcrumbItem[] | null) {
    const { setOverride, clearOverride } = _useBreadcrumbs();

    React.useEffect(() => {
        if (items) setOverride(scope, items);
        return () => clearOverride(scope);
    }, [scope, items, setOverride, clearOverride]);
}

// helper hook that infers the scope from current pathname
export function useSetBreadcrumbs(items: BreadcrumbItem[] | null) {
    const pathname = usePathname();
    useBreadcrumbOverride(pathname, items);
}

// helper hook to override a specific dynamic segment (like an ID)
export function useBreadcrumbDynamic(segment: string | undefined, label: string | undefined) {
    const { setLabelOverride, clearLabelOverride } = _useBreadcrumbs();

    React.useEffect(() => {
        if (segment && label) {
            setLabelOverride(segment, label);
        }
        return () => {
            if (segment) {
                clearLabelOverride(segment);
            }
        };
    }, [segment, label, setLabelOverride, clearLabelOverride]);
}