"use client";

import { cn } from "@/lib/utils";
import { AdminCategory } from "@starter/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Grid2x2, FolderOpen } from "lucide-react";

interface CategoryFilterProps {
    categories: AdminCategory[];
    value: string | undefined;
    onChange: (categoryId: string | undefined) => void;
    isLoading?: boolean;
}

export function CategoryFilter({
    categories,
    value,
    onChange,
    isLoading,
}: CategoryFilterProps) {
    if (isLoading) {
        return (
            <div className="flex items-center gap-2">
                {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-7 w-24 rounded-md" />
                ))}
            </div>
        );
    }

    // Sort alphabetically by name
    const sortedCategories = [...categories].sort((a, b) =>
        a.name.localeCompare(b.name)
    );

    return (
        <div className="flex flex-wrap items-center gap-1.5">
            <FilterChip
                active={!value}
                onClick={() => onChange(undefined)}
                icon={<Grid2x2 className="size-3.5" />}
            >
                Alle
            </FilterChip>

            {sortedCategories.map((cat) => (
                <FilterChip
                    key={cat.id}
                    active={value === cat.id}
                    onClick={() => onChange(value === cat.id ? undefined : cat.id)}
                    icon={<FolderOpen className="size-3.5" />}
                >
                    {cat.name}
                    {cat.product_count > 0 && (
                        <span className="ml-0.5 text-[10px] opacity-60 tabular-nums">
                            {cat.product_count}
                        </span>
                    )}
                </FilterChip>
            ))}
        </div>
    );
}

function FilterChip({
    active,
    onClick,
    icon,
    children,
}: {
    active: boolean;
    onClick: () => void;
    icon?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
            )}
        >
            {icon && <span className="opacity-80">{icon}</span>}
            {children}
        </button>
    );
}
