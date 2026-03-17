import { cn } from "@/lib/utils";

export type StatusBadgeProps = {
    color: "green" | "red" | "yellow" | "blue"
    label: string
}
interface Props {
    config: StatusBadgeProps
    className?: string
}

const colors: Record<StatusBadgeProps["color"], string> = {
    green: "bg-green-500",
    red: "bg-red-500",
    yellow: "bg-yellow-500",
    blue: "bg-blue-500",
}

const StatusBadge = ({ config, className }: Props) => {
    if (!config) return
    const { color, label } = config;

    const colorClass = colors[color];

    return (
        <div className={cn("py-1 flex items-center gap-2 rounded-md text-xs font-medium w-min", className)}>
            <div className={cn("size-2.5 rounded-xs", colorClass)} />
            <span>{label}</span>
        </div>
    );
};

export default StatusBadge;