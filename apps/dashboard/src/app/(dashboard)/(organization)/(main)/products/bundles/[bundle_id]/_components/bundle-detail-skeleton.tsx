import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function BundleDetailSkeleton() {
    return (
        <div className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
            <div className="space-y-4">
                {/* General card skeleton */}
                <Card>
                    <CardHeader>
                        <Skeleton className="h-5 w-40" />
                        <Skeleton className="h-4 w-72" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {Array.from({ length: 4 }).map((_, idx) => (
                            <Skeleton key={idx} className="h-8 w-full" />
                        ))}
                    </CardContent>
                </Card>

                {/* Products card skeleton */}
                <Card>
                    <CardHeader>
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-4 w-56" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {Array.from({ length: 3 }).map((_, idx) => (
                            <Skeleton key={idx} className="h-14 w-full rounded-md" />
                        ))}
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-4">
                {/* Pricing card skeleton */}
                <Card>
                    <CardHeader>
                        <Skeleton className="h-5 w-36" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {Array.from({ length: 2 }).map((_, idx) => (
                            <Skeleton key={idx} className="h-8 w-full" />
                        ))}
                    </CardContent>
                </Card>

                {/* Status card skeleton */}
                <Card>
                    <CardHeader>
                        <Skeleton className="h-5 w-28" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
