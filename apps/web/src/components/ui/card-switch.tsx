import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Input } from "./input";

interface CardSwitchProps {
    title: string;
    description?: string;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
    className?: string;
}

export function CardSwitch({
    title,
    description,
    checked,
    onCheckedChange,
    disabled,
    className,
}: CardSwitchProps) {
    const toggle = () => {
        if (disabled) return;
        onCheckedChange(!checked);
    };
    console.log("checked", checked);
    return (
        <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled || undefined}
            className={cn(
                "flex flex-row items-center justify-between rounded-lg border p-4 transition-colors",
                !disabled && "cursor-pointer hover:bg-muted/50",
                disabled && "opacity-50 cursor-not-allowed",
                className
            )}
            onClick={toggle}
            onKeyDown={(e) => {
                if (disabled) return;
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle();
                }
            }}
        >
            <div className="space-y-0.5">
                <div className="text-xs font-medium">{title}</div>
                {description && (
                    <div className="text-xs text-muted-foreground">{description}</div>
                )}
            </div>

            {/* <Switch
                checked={checked}
                disabled={disabled}
                className="cursor-pointer"
                onCheckedChange={onCheckedChange}
                // prevent the switch click from also triggering the card toggle
                onClick={(e) => e.stopPropagation()}
            /> */}
            {/* Temporary until the bug is fixed */}
            <div className="">
                <Input
                    type="checkbox"
                    size={15}
                    checked={checked}
                    disabled={disabled}
                    onChange={(e) => onCheckedChange(e.target.checked)}
                />
            </div>
        </div>
    );
}
