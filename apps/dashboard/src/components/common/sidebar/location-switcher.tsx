"use client";

import { Check, MoreHorizontal, Settings, LogOut, Store, Shield } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { logout } from "@/modules/auth/api/logout";
import { useLocations } from "@/modules/location/hooks/queries";
import { useAuth } from "@/modules/auth/context/auth-context";
import { isOwner } from "@/modules/auth/policy/roles";
import { STORAGE_KEY_LAST_VISITED_ROUTE_ORG, getStorageKeyLastVisitedRouteLoc } from "@/lib/constants";
import { getLastVisitedRoute } from "@/lib/utils/get-last-visitted";

export function LocationSwitcher() {
    const params = useParams();
    const router = useRouter();
    const locationId = params.location_id as string | undefined;
    const { data: locations, isLoading } = useLocations();
    const { authUser } = useAuth();

    const activeLocation = locationId
        ? locations?.find((location) => location.id === locationId)
        : null;

    const isOrgLevel = !locationId;
    const userIsOwner = authUser ? isOwner(authUser) : false;

    const handleLogout = async () => {
        await logout();
    };

    if (isLoading) {
        return (
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton size="lg">
                        <Skeleton className="size-8 rounded-lg" />
                        <div className="grid flex-1 gap-1 text-left text-sm leading-tight">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-3 w-16" />
                        </div>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        );
    }

    const triggerLabel = isOrgLevel
        ? { name: "Admin", subtitle: "Organisation" }
        : activeLocation
            ? { name: activeLocation.name, subtitle: activeLocation.city }
            : null;

    if (!triggerLabel) return null;

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                        >
                            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                {isOrgLevel ? <Shield className="size-4" /> : <Store className="size-4" />}
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-semibold uppercase">
                                    {triggerLabel.name}
                                </span>
                                <span className="truncate text-xs">{triggerLabel.subtitle}</span>
                            </div>
                            <MoreHorizontal className="ml-auto" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="start"
                        side="bottom"
                        sideOffset={4}
                    >
                        {userIsOwner && (
                            <>
                                <DropdownMenuItem
                                    onClick={() => {
                                        const last = getLastVisitedRoute(STORAGE_KEY_LAST_VISITED_ROUTE_ORG, "/");
                                        router.push(last);
                                    }}
                                    className="gap-2 p-2 flex items-center cursor-pointer"
                                >
                                    <div className="flex size-6 items-center justify-center rounded-sm border bg-primary/10">
                                        <Shield className="size-4 shrink-0 text-primary" />
                                    </div>
                                    <span className="font-medium">Organisation</span>
                                    {isOrgLevel && (
                                        <Check className="ml-auto size-4" />
                                    )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                            </>
                        )}

                        <DropdownMenuLabel className="text-xs text-muted-foreground">
                            Standorte
                        </DropdownMenuLabel>
                        {locations?.map((location) => (
                            <DropdownMenuItem
                                key={location.id}
                                onClick={() => {
                                    const last = getLastVisitedRoute(getStorageKeyLastVisitedRouteLoc(location.id), `/l/${location.id}`);
                                    router.push(last);
                                }}
                                className="gap-2 p-2 flex items-center cursor-pointer"
                            >
                                <div className="flex size-6 items-center justify-center rounded-sm border">
                                    <Store className="size-4 shrink-0" />
                                </div>
                                <span className="font-medium">{location.name}</span>
                                {location.id === locationId && (
                                    <Check className="ml-auto size-4" />
                                )}
                            </DropdownMenuItem>
                        ))}

                        {!isOrgLevel && activeLocation && (
                            <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild className="gap-2 p-2">
                                    <Link href={`/l/${locationId}/settings`} className="flex items-center gap-2 w-full">
                                        <div className="flex size-6 items-center justify-center rounded-md border bg-background">
                                            <Settings className="size-4" />
                                        </div>
                                        <div className="font-medium text-muted-foreground">Standort Einstellungen</div>
                                    </Link>
                                </DropdownMenuItem>
                            </>
                        )}

                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            className="gap-2 text-destructive focus:text-destructive"
                            onClick={handleLogout}
                        >
                            <LogOut className="size-4" />
                            <div className="font-medium">Abmelden</div>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
