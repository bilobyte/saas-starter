import { LucideIcon, MoreHorizontal } from "lucide-react"
import { DropdownMenu, DropdownMenuItem, DropdownMenuContent, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Button } from "../ui/button"
import { cn } from "@/lib/utils"

export type DropdownMenuItemType = {
    label: string
    icon?: LucideIcon
    onClick: () => void
    destructive?: boolean
    variant?: "default" | "destructive"
    className?: string
}

type DropdownProps = {
    items: DropdownMenuItemType[]
    icon?: LucideIcon
}

const Dropdown = ({ items, icon = MoreHorizontal }: DropdownProps) => {
    const Icon = icon
    return <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
                <Icon className="size-4" />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
            {items.map((item) => {
                const Icon = item.icon
                return (
                    <DropdownMenuItem
                        key={item.label}
                        onClick={item.onClick}
                        className={cn(
                            item.className
                        )}
                        variant={item.variant}
                    >
                        {Icon && <Icon className="size-4" />}
                        {item.label}
                    </DropdownMenuItem>
                )
            })}
        </DropdownMenuContent>
    </DropdownMenu>
}

export default Dropdown