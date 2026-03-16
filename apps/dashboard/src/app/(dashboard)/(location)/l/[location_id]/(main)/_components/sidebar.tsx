"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
    FolderKanban,
    LayoutDashboard,
    Settings,
    Users2,
} from "lucide-react";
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
    SidebarSeparator,
} from "@/components/ui/sidebar";
import { LocationSwitcher } from "@/components/common/sidebar/location-switcher";
import { UserNav } from "@/components/common/sidebar/user-nav";
import SidebarNavItem from "@/components/common/sidebar/sidebar-nav-item";
import { locationScopedHref } from "@/modules/location/utils";
import { useMemo } from "react";
import { useLocationId } from "@/modules/location/hooks/use-location-id";
import { SidebarGroupType } from "@/components/common/sidebar/types";

export default function LocationMainSidebar() {
    const pathname = usePathname();
    const locationId = useLocationId();

    const sidebarGroups = useMemo(() => {
        return [
            {
                label: "Übersicht",
                items: [
                    {
                        href: locationScopedHref("/", locationId),
                        label: "Dashboard",
                        icon: LayoutDashboard,
                        exact: true
                    }
                ]
            },
            {
                label: "Standort",
                items: [
                    {
                        href: locationScopedHref("/settings", locationId),
                        label: "Allgemein",
                        icon: Settings,
                    },
                    {
                        href: locationScopedHref("/settings/staff", locationId),
                        label: "Team",
                        icon: Users2
                    },
                    {
                        href: locationScopedHref("/settings/media", locationId),
                        label: "Assets",
                        icon: FolderKanban,
                    }
                ]
            }
        ] satisfies SidebarGroupType[];
    }, [locationId]);


    return (
        <Sidebar collapsible="icon">

            <SidebarHeader>
                <LocationSwitcher />
                <SidebarSeparator dotted />
            </SidebarHeader>


            <SidebarContent>
                {sidebarGroups.map((group) => (
                    <SidebarGroup key={group.label}>
                        <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                        <SidebarMenu>
                            {group.items.map((item) => (
                                <SidebarNavItem
                                    key={item.href}
                                    item={item}
                                    pathname={pathname}
                                />
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            tooltip="Einstellungen"
                        >
                            <Link href={locationScopedHref("/settings", locationId)}>
                                <Settings />
                                <span>Einstellungen</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <UserNav />
            </SidebarFooter>

            <SidebarRail />

        </Sidebar>
    );
}
