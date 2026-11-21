import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface CardCheckboxProps {
    title: string;
    description?: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
    className?: string;
}

export function CardCheckbox({
    title,
    description,
    checked,
    onCheckedChange,
    disabled,
    className,
}: CardCheckboxProps) {
    const toggle = () => {
        if (disabled) return;
        onCheckedChange(!checked);
    };

    return (
        <div
            role="checkbox"
            aria-checked={checked}
            aria-disabled={disabled || undefined}
            tabIndex={disabled ? -1 : 0}
            onClick={toggle}
            onKeyDown={(e) => {
                if (disabled) return;
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle();
                }
            }}
            className={cn(
                "group flex items-center justify-between gap-4 rounded-lg border p-4 transition-all",
                checked && !disabled && "bg-primary/4",
                !disabled && "cursor-pointer",
                disabled && "cursor-not-allowed opacity-50",
                className
            )}
        >
            <div className="space-y-0.5 min-w-0">
                <div className="text-sm font-medium leading-none">{title}</div>
                {description && (
                    <div className="text-xs text-muted-foreground">{description}</div>
                )}
            </div>

            {/* Custom checkbox */}
            <div
                className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-all",
                    checked
                        ? "border-primary bg-primary text-background"
                        : "border-input bg-background group-hover:border-primary/40"
                )}
            >
                {checked && <Check className="size-2.5 stroke-3" />}
            </div>
        </div>
    );
}