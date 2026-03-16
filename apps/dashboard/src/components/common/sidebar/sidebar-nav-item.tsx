import { SidebarLinkProps } from "./types";
import { SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import Link from "next/link";

const SidebarNavItem = ({ item, pathname }: {
    item: SidebarLinkProps;
    pathname: string;
}) => {
    const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);

    // If item has sub-items
    if (item.subItems && item.subItems.length > 0) {
        const isAnySubActive = item.subItems.some(sub => {
            return pathname === sub.href || pathname.startsWith(sub.href + "/");
        });

        // Show sub-items if the parent is active or any sub-item is active
        const showSubItems = isActive || isAnySubActive;

        return (
            <SidebarMenuItem>
                <SidebarMenuButton
                    asChild
                    tooltip={item.label}
                    isActive={isActive && !isAnySubActive}
                    className={cn(
                        isActive && !isAnySubActive && "shadow-xs font-bold!"
                    )}
                >
                    <Link href={item.href}>
                        {item.icon && <item.icon />}
                        <span>{item.label}</span>
                    </Link>
                </SidebarMenuButton>

                {showSubItems && (
                    <SidebarMenuSub>
                        {item.subItems.map((subItem) => {
                            const isSubActive = pathname === subItem.href || pathname.startsWith(subItem.href + "/");

                            return (
                                <SidebarMenuSubItem key={subItem.href}>
                                    <SidebarMenuSubButton
                                        asChild
                                        isActive={isSubActive}
                                        className={cn(
                                            !isSubActive && "text-foreground/80!",
                                            isSubActive && "shadow-xs font-bold!"
                                        )}
                                    >
                                        <Link href={subItem.href}>
                                            {subItem.icon && <subItem.icon />}
                                            <span>{subItem.label}</span>
                                        </Link>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            );
                        })}
                    </SidebarMenuSub>
                )}
            </SidebarMenuItem>
        );
    }

    // Regular menu item without sub-items
    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                asChild
                isActive={isActive}
                tooltip={item.label}
                className={cn(
                    isActive && "shadow-xs font-semibold"
                )}
            >
                <Link href={item.href}>
                    {item.icon && <item.icon />}
                    <span>{item.label}</span>
                </Link>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
}

export default SidebarNavItem;