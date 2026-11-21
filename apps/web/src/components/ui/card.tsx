import * as React from "react"

import { cn } from "@/lib/utils"

function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn("ring-foreground/10 bg-card text-card-foreground gap-4 overflow-hidden rounded-lg py-4 text-xs/relaxed ring-1 has-[>img:first-child]:pt-0 data-[size=sm]:gap-3 data-[size=sm]:py-3 *:[img:first-child]:rounded-t-lg *:[img:last-child]:rounded-b-lg group/card flex flex-col shadow-md", className)}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "gap-1 rounded-t-lg px-4 group-data-[size=sm]/card:px-3 [.border-b]:pb-3 group-data-[size=sm]/card:[.border-b]:pb-3 group/card-header @container/card-header grid auto-rows-min items-start has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("text-lg font-semibold leading-none", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-muted-foreground text-xs/relaxed", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-4 group-data-[size=sm]/card:px-3", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("rounded-b-lg px-4 group-data-[size=sm]/card:px-3 [.border-t]:pt-4 group-data-[size=sm]/card:[.border-t]:pt-3 flex items-center", className)}
      {...props}
    />
  )
}

// ============================================================
// CARD TABLE COMPONENTS
// ============================================================

interface CardRowsProps extends React.ComponentProps<"div"> {
  /** Number of columns - cells will be distributed evenly */
  columns?: number;
}

/**
 * Container for CardRow components. Sets up a CSS grid with evenly-spaced columns.
 * The `columns` prop defines how many cells per row (default: auto based on children).
 */
function CardRows({ className, columns, style, ...props }: CardRowsProps) {
  return (
    <div
      data-slot="card-rows"
      className={cn("divide-y divide-border", className)}
      style={{
        ...style,
        "--card-row-columns": columns,
      } as React.CSSProperties}
      {...props}
    />
  )
}

interface CardRowProps extends React.ComponentProps<"div"> {
  /** Optional action element to display at the end of the row */
  action?: React.ReactNode;
}

/**
 * A single row within CardRows. Uses CSS grid for even column distribution.
 */
function CardRow({ className, action, children, ...props }: CardRowProps) {
  return (
    <div
      data-slot="card-row"
      className={cn(
        "grid items-center gap-4 py-2",
        "grid-cols-[1fr_1fr_1fr_1fr_auto]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

interface CardCellProps extends React.ComponentProps<"div"> {
  /** Optional label displayed above the value */
  label?: string;
  /** If true, shows muted/empty styling */
  empty?: boolean;
}

/**
 * A cell within a CardRow. Can optionally display a label above the content.
 */
function CardCell({ className, label, empty, children, ...props }: CardCellProps) {
  return (
    <div
      data-slot="card-cell"
      className={cn("min-w-0", className)}
      {...props}
    >
      {label && (
        <div className="text-xs text-muted-foreground mb-0.5 truncate">
          {label}
        </div>
      )}
      <div className={cn(
        "text-sm truncate",
        empty && "text-muted-foreground/60 italic"
      )}>
        {children}
      </div>
    </div>
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
  CardRows,
  CardRow,
  CardCell,
}

