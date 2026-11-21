import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "../ui/card"
import { Button } from "../ui/button"
import { ReactNode } from "react"
import { Skeleton } from "../ui/skeleton"
import { cn } from "@/lib/utils"
import Dropdown, { type DropdownMenuItemType } from "./dropdown"

type DetailsCardProps = {
    title: ReactNode
    description?: ReactNode
    menuItems?: DropdownMenuItemType[]
    children: ReactNode
    className?: string
}

export const DetailsCard = ({ title, description, children, menuItems, className }: DetailsCardProps) => {
    return <Card className={cn("p-0! gap-0!", className)}>
        <CardHeader className="px-5! py-4! border-b m-0! gap-0!">
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                    <CardTitle className="text-xl">{title}</CardTitle>
                    {description &&
                        <CardDescription className="leading-tight">
                            {description}
                        </CardDescription>
                    }
                </div>
                {menuItems && menuItems.length > 0 && (
                    <Dropdown items={menuItems} />
                )}
            </div>
        </CardHeader>
        <CardContent className="px-0!">
            {children}
        </CardContent>
    </Card>
}

interface DetailRowProps {
    label: ReactNode;
    value: ReactNode;
}

export const DetailsCardRow = ({ label, value }: DetailRowProps) => {
    return (
        <div className="grid grid-cols-3 gap-3 border-b last:border-b-0 px-5 py-4 items-start">
            <div className="col-span-1 text-xs text-muted-foreground mt-0.5">{label}</div>
            <div className="col-span-2 text-sm">{value}</div>
        </div>
    );
}

export const DetailsCardSkeleton = ({ rows = 4 }: { rows?: number }) => {
    return (
        <DetailsCard
            title={<Skeleton className="h-6 w-40" />}
            description={<Skeleton className="h-4 w-52" />}
        >
            {Array.from({ length: rows }).map((_, i) => (
                <DetailsCardRow
                    value={<Skeleton className="h-3 w-24" />}
                    label={<Skeleton className="h-4 w-32 col-span-2" />}
                />
            ))}
        </DetailsCard>
    )
}