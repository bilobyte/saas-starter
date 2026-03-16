"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings, Undo2, UserCog } from "lucide-react";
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
import { SidebarGroupType } from "@/components/common/sidebar/types";
import { getLastVisitedRoute } from "@/lib/utils/get-last-visitted";
import { STORAGE_KEY_LAST_VISITED_ROUTE_DASHBOARD } from "@/lib/constants";

const SettingsSidebar = () => {
    const pathname = usePathname();

    const settingsGroups = [
        {
            label: "Allgemein",
            items: [
                { label: "Uebersicht", href: "/settings", icon: Settings },
                { label: "Profil", href: "/settings/profile", icon: UserCog },
            ],
        },
    ] satisfies SidebarGroupType[];

    const lastVisitedRoute = getLastVisitedRoute(STORAGE_KEY_LAST_VISITED_ROUTE_DASHBOARD, "/");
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
