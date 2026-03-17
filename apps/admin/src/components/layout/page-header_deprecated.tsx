import { cn } from "@/lib/utils";


/*
 * This file is deprecated. Use from page-layout.tsx
 */



interface PageHeaderProps {
    title: string | React.ReactNode;
    description?: React.ReactNode;
    actions?: React.ReactNode;
    className?: string;
}

/** @deprecated Use from page-layout.tsx */
export function PageHeaderDeprecated({
    title,
    description,
    actions,
    className,
}: PageHeaderProps) {
    return (
        <div className={cn("flex items-start justify-between gap-4", className)}>
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold">{title}</h1>
                {description && (
                    <p className="text-sm text-muted-foreground">{description}</p>
                )}
            </div>
            {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
        </div>
    );
}
