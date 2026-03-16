import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface InputProps extends React.ComponentProps<"input"> {
  icon?: "search" | React.ReactNode;
  iconPosition?: "start" | "end";
}

function Input({
  className,
  type,
  icon,
  iconPosition = "start",
  ...props
}: InputProps) {
  const resolvedIcon = icon === "search" ? <Search className="size-3" /> : icon;

  return (
    <div className="relative w-full">
      {resolvedIcon && iconPosition === "start" && (
        <div className="pointer-events-none absolute inset-y-0 left-2 flex items-center text-muted-foreground">
          {resolvedIcon}
        </div>
      )}

      <input
        type={type}
        data-slot="input"
        className={cn(
          "bg-background border-input focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 h-7 rounded-md border px-2 py-0.5 text-sm transition-colors focus-visible:ring-2 aria-invalid:ring-2 md:text-xs/relaxed placeholder:text-muted-foreground w-full min-w-0 outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
          resolvedIcon && iconPosition === "start" && "pl-7",
          resolvedIcon && iconPosition === "end" && "pr-7",
          className
        )}
        {...props}
      />

      {resolvedIcon && iconPosition === "end" && (
        <div className="absolute inset-y-0 right-2 flex items-center text-muted-foreground">
          {resolvedIcon}
        </div>
      )}
    </div>
  );
}

export { Input };
