import React from "react"
import { cn } from "@/lib/utils"

interface PageLayoutProps {
    children: React.ReactNode
    className?: string
}

export function PageContainer({
    children,
    className
}: PageLayoutProps) {
    return (
        <div className={cn(
            "flex flex-col h-full",
            "p-4 md:p-6 lg:p-8",
            "container mx-auto",
            // "space-y-4",
            className
        )}>
            {children}
        </div>
    )
}

interface PageHeaderProps {
    children?: React.ReactNode
    actions?: React.ReactNode
    className?: string
}

export function PageHeader({
    children,
    actions,
    className
}: PageHeaderProps) {
    return (
        <div className={cn("flex items-center justify-between gap-4 mb-4")}>
            <div className={cn("flex flex-col gap-1", className)}>
                {children}
            </div>
            {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
        </div>
    )
}

interface PageTitleProps {
    className?: string
    children: React.ReactNode
}

export function PageTitle({ className, children }: PageTitleProps) {
    return (
        <h1 className={cn("text-2xl font-semibold", className)}>{children}</h1>
    )
}

interface PageDescriptionProps {
    className?: string
    children: React.ReactNode
}

export function PageDescription({ className, children }: PageDescriptionProps) {
    return (
        <p className={cn("text-sm text-muted-foreground", className)}>{children}</p>
    )
}
