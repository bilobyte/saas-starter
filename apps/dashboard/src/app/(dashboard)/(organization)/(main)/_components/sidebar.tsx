"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChartNoAxesColumn, LayoutDashboard, Package, PlusIcon, Settings, Store, TagIcon, Users2 } from "lucide-react";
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
import { SidebarGroupType } from "@/components/common/sidebar/types";

const sidebarGroups: SidebarGroupType[] = [
    {
        label: "Übersicht",
        items: [
            {
                href: "/",
                label: "Dashboard",
                icon: LayoutDashboard,
                exact: true,
            },
            {
                href: "/analytics",
                label: "Analysen",
                icon: ChartNoAxesColumn,
            },
        ],
    },
    {
        label: "Katalog",
        items: [
            {
                href: "/products",
                label: "Produkte",
                icon: TagIcon,
                subItems: [
                    {
                        href: "/products/categories",
                        label: "Kategorien",
                    },
                    {
                        href: "/products/bundles",
                        label: "Menüs",
                    },
                    {
                        href: "/products/modifiers",
                        label: "Extras",
                    },
                    {
                        href: "/products/tags",
                        label: "Tags",
                    },
                ]
            },
        ],
    },
    {
        label: "Organisation",
        items: [

            {
                href: "/staff",
                label: "Personal",
                icon: Users2,
            },
        ],
    },
];

export default function MainSidebar() {
    const pathname = usePathname();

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
                            <Link href="/settings">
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
