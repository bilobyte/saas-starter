import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type PageStateProps = {
    title: string;
    description: string;
    action?: ReactNode;
};

export function PageLoadingState({ title, description, action }: PageStateProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            {action && <CardContent>{action}</CardContent>}
        </Card>
    );
}

type PageErrorStateProps = PageStateProps & {
    onRetry?: () => void;
};

export function PageErrorState({ title, description, onRetry, action }: PageErrorStateProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            {(onRetry || action) && (
                <CardContent className="flex gap-3">
                    {onRetry && (
                        <Button variant="outline" size="sm" onClick={onRetry}>
                            Erneut laden
                        </Button>
                    )}
                    {action}
                </CardContent>
            )}
        </Card>
    );
}

export function PageEmptyState({ title, description, action }: PageStateProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            {action && <CardContent>{action}</CardContent>}
        </Card>
    );
}
