"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BadgePercent, ImageIcon, Settings, Store, Tags, Undo2, User, Users } from "lucide-react";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar";
import { UserNav } from "@/components/common/sidebar/user-nav";
import { useMemo } from "react";
import { SidebarGroupType } from "@/components/common/sidebar/types";
import { getLastVisitedRoute } from "@/lib/utils/get-last-visitted";
import { STORAGE_KEY_LAST_VISITED_ROUTE_ORG } from "@/lib/constants";

const SettingsSidebar = () => {
    const pathname = usePathname();

    const settingsGroups = useMemo(() => {
        return [
            {
                label: "Allgemein",
                items: [
                    { label: "Allgemein", href: "/settings", icon: Settings },
                    { label: "Medien", href: "/settings/assets", icon: ImageIcon },
                    { label: "Steuern", href: "/settings/tax", icon: BadgePercent },
                ],
            },
            {
                label: "Verwaltung",
                items: [
                    { label: "Personal", href: "/settings/users", icon: Users },
                    { label: "Standorte", href: "/settings/locations", icon: Store },
                ],
            }
        ] satisfies SidebarGroupType[];
    }, []);

    const lastVisitedRoute = getLastVisitedRoute(STORAGE_KEY_LAST_VISITED_ROUTE_ORG, "/");
    const backRoute = !lastVisitedRoute.startsWith("/settings") ? lastVisitedRoute : "/";

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild>
                            <Link href={backRoute}>
                                <Undo2 className="size-5!" />
                                <span className="text-sm">Einstellungen</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                {settingsGroups.map((group) => (
                    <SidebarGroup key={group.label}>
                        <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                        <SidebarMenu>
                            {group.items.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <SidebarMenuItem key={item.href}>
                                        <SidebarMenuButton asChild isActive={isActive}>
                                            <Link href={item.href}>
                                                <item.icon />
                                                <span>{item.label}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter>
                <UserNav />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}

export default SettingsSidebar;