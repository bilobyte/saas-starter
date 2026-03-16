"use client";

import { Skeleton } from "@/components/ui/skeleton";

export const AssetCardSkeleton = () => {
    return (
        <div className="rounded-lg border bg-card overflow-hidden">
            <Skeleton className="aspect-square rounded-none" />
            <div className="p-3 flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="size-8 rounded-md" />
            </div>
        </div>
    );
};

export const AssetListItemSkeleton = () => {
    return (
        <div className="flex items-center gap-4 py-3 border-b last:border-b-0">
            <Skeleton className="size-14 rounded-md shrink-0" />
            <div className="flex-1 min-w-0">
                <Skeleton className="h-4 w-48" />
            </div>
            <Skeleton className="h-3 w-16 hidden sm:block" />
            <Skeleton className="h-3 w-24 hidden md:block" />
            <Skeleton className="size-8 rounded-md" />
        </div>
    );
};

interface AssetGridSkeletonProps {
    count?: number;
}

export const AssetGridSkeleton = ({ count = 10 }: AssetGridSkeletonProps) => {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: count }).map((_, i) => (
                <AssetCardSkeleton key={i} />
            ))}
        </div>
    );
};

interface AssetListSkeletonProps {
    count?: number;
}

export const AssetListSkeleton = ({ count = 8 }: AssetListSkeletonProps) => {
    return (
        <div>
            {Array.from({ length: count }).map((_, i) => (
                <AssetListItemSkeleton key={i} />
            ))}
        </div>
    );
};
