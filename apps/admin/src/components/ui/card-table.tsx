import * as React from "react"
import { cn } from "@/lib/utils"

const CardTable = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("w-full", className)}
        {...props}
    />
))
CardTable.displayName = "CardTable"

const CardTableHeader = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("grid w-full items-center gap-4 border-b px-4 py-2", className)}
        {...props}
    />
))
CardTableHeader.displayName = "CardTableHeader"

const CardTableBody = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("w-full divide-y divide-border", className)}
        {...props}
    />
))
CardTableBody.displayName = "CardTableBody"

const CardTableRow = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("grid w-full items-center gap-4 px-4 py-2 transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted", className)}
        {...props}
    />
))
CardTableRow.displayName = "CardTableRow"

const CardTableHead = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn(
            "text-xs font-medium text-muted-foreground text-left align-middle [&:has([role=checkbox])]:pr-0",
            className
        )}
        {...props}
    />
))
CardTableHead.displayName = "CardTableHead"

const CardTableCell = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn("text-sm align-middle [&:has([role=checkbox])]:pr-0 truncate", className)}
        {...props}
    />
))
CardTableCell.displayName = "CardTableCell"

export {
    CardTable,
    CardTableHeader,
    CardTableBody,
    CardTableHead,
    CardTableRow,
    CardTableCell,
}
