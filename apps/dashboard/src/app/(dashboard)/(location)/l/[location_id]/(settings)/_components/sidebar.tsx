"use client";

import { usePathname } from "next/navigation";
import { useMemo } from "react";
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
import { locationScopedHref } from "@/modules/location/utils";
import { useLocationId } from "@/modules/location/hooks/use-location-id";
import Link from "next/link";
import {
    Settings,
    Clock,
    ShoppingBag,
    Truck,
    BadgeEuro,
    CreditCard,
    Bell,
    Users,
    Palette,
    Shield,
    Undo2,
    ImageIcon,
} from "lucide-react";
import { LocationSwitcher } from "@/components/common/sidebar/location-switcher";
import SidebarNavItem from "@/components/common/sidebar/sidebar-nav-item";
import { UserNav } from "@/components/common/sidebar/user-nav";
import { getLastVisitedRoute } from "@/lib/utils/get-last-visitted";
import { getStorageKeyLastVisitedRouteLoc, STORAGE_KEY_LAST_VISITED_ROUTE_LOC_PREFIX } from "@/lib/constants";

const LocationSettingsSidebar = () => {
    const pathname = usePathname();
    const locationId = useLocationId();

    const sidebarGroups = useMemo(() => {
        const s = (path: string) => locationScopedHref(path, locationId);

        return [
            {
                // label: "Allgemein",
                items: [
                    { href: s("/settings"), label: "Allgemein", icon: Settings },
                    { href: s("/settings/hours"), label: "Öffnungszeiten", icon: Clock },
                    { href: s("/settings/media"), label: "Medien", icon: ImageIcon },
                ],
            },
            {
                label: "Betrieb",
                items: [
                    { href: s("/settings/order-handling"), label: "Bestellabwicklung", icon: ShoppingBag },
                    { href: s("/settings/fulfillment"), label: "Auslieferung", icon: Truck },
                ],
            },
            {
                label: "Finanzen",
                items: [
                    { href: s("/settings/pricing-taxes"), label: "Preise & Steuern", icon: BadgeEuro },
                    { href: s("/settings/payments"), label: "Zahlungen", icon: CreditCard },
                ],
            },
            {
                label: "Team & Kommunikation",
                items: [
                    { href: s("/settings/notifications"), label: "Benachrichtigungen", icon: Bell },
                    { href: s("/settings/staff"), label: "Personal", icon: Users },
                ],
            },
            {
                label: "Marke",
                items: [
                    { href: s("/settings/branding"), label: "Markendesign", icon: Palette },
                ],
            },
            {
                label: "Erweitert",
                items: [
                    { href: s("/settings/advanced"), label: "Erweitert", icon: Shield },
                ],
            },
        ];
    }, [locationId]);

    const lastVisitedRoute = getLastVisitedRoute(getStorageKeyLastVisitedRouteLoc(locationId), `/l/${locationId}`);
    const backRoute = !lastVisitedRoute.startsWith(`/l/${locationId}/settings`) ? lastVisitedRoute : `/l/${locationId}`;

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader>
                <LocationSwitcher />
                <SidebarSeparator dotted />
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild>
                            <Link href={backRoute}>
                                <Undo2 className="size-5!" />
                                <span className="text-sm">Standort Einstellungen</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarGroup>

                {sidebarGroups.map((group, i) => (
                    <SidebarGroup key={group.label ?? i}>
                        {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
                        <SidebarMenu>
                            {group.items.map((item) => (
                                <SidebarNavItem key={item.href} item={item} pathname={pathname} />
                            ))}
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
};

export default LocationSettingsSidebar;
