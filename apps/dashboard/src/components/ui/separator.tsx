"use client"

import * as React from "react"
import { Separator as SeparatorPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  dotted = false,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root> & { dotted?: boolean }) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        dotted ? "bg-transparent border-dotted" : "bg-border",
        dotted && orientation === "horizontal" && "border-b",
        dotted && orientation === "vertical" && "border-l",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
