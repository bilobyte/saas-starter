"use client";

import * as React from "react";

import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Skeleton } from "@/components/ui/skeleton";

import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
} from "@/components/ui/sidebar";

import { logout } from "@/modules/auth/api/logout";
import { useRouter } from "next/navigation";
import { Settings, LogOut, MoreHorizontal, UserIcon } from "lucide-react";

import { useMyProfile } from "@/modules/user-profile/hooks";
import { useProfileDialog } from "@/modules/user-profile/context";
import type { AdminUserProfile } from "@starter/types";

function getInitials(user?: Partial<AdminUserProfile> | null) {
    const display = (user?.display_name ?? "").trim();
    if (display) return display.slice(0, 1).toUpperCase();

    const first = (user?.first_name ?? "").trim();
    const last = (user?.last_name ?? "").trim();
    if (first || last) return `${first.slice(0, 1)}${last.slice(0, 1)}`.toUpperCase();

    const email = (user?.email ?? "").trim();
    if (email) return email.slice(0, 1).toUpperCase();

    return "U";
}

function getDisplayName(user?: Partial<AdminUserProfile> | null) {
    const dn = (user?.display_name ?? "").trim();
    if (dn) return dn;

    const first = (user?.first_name ?? "").trim();
    const last = (user?.last_name ?? "").trim();
    const full = `${first} ${last}`.trim();
    if (full) return full;

    return "Administrator";
}

function getSecondary(user?: Partial<AdminUserProfile> | null) {
    const email = (user?.email ?? "").trim();
    if (email) return email;
    return "—";
}

export function UserNav() {
    const { data: user, isLoading, isError } = useMyProfile() as {
        data?: AdminUserProfile;
        isLoading: boolean;
        isError?: boolean;
    };

    const { openProfileDialog } = useProfileDialog();
    const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = React.useState(false);

    const disabled = isLoading || isLoggingOut;

    const handleLogout = async () => {
        if (disabled) return;
        setIsLoggingOut(true);
        try {
            await logout();
            // If your logout doesn't redirect, do it explicitly:
            // router.replace("/login");
        } finally {
            setIsLoggingOut(false);
        }
    };

    // Skeleton: keep identical layout so nothing jumps.
    if (isLoading) {
        return (
            <>
                <SidebarSeparator dotted />
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton disabled className="opacity-100">
                            <div className="flex items-center gap-2 w-full">
                                <Skeleton className="h-8 w-8 rounded-lg" />
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <Skeleton className="h-4 w-32" />
                                    <Skeleton className="h-3 w-44 mt-1" />
                                </div>
                                <Skeleton className="h-4 w-4 ml-auto rounded" />
                            </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </>
        );
    }

    // Degraded state: still usable, just not pretty.
    const name = getDisplayName(user);
    const secondary = getSecondary(user);
    const initials = getInitials(user);
    const avatarUrl = user?.avatar_url ?? undefined;

    return (
        <>
            <SidebarSeparator dotted />
            <SidebarMenu>
                <SidebarMenuItem>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <SidebarMenuButton
                                disabled={disabled}
                                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                            >
                                <Avatar className="h-8 w-8 rounded-lg">
                                    {avatarUrl ? <AvatarImage src={avatarUrl} alt={name} /> : null}
                                    <AvatarFallback className="rounded-lg bg-primary/10 text-primary">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>

                                <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                                    <span className="truncate font-semibold">{name}</span>
                                    <span className="truncate text-xs text-muted-foreground">
                                        {secondary}
                                    </span>
                                </div>

                                <MoreHorizontal className="ml-auto size-4" />
                            </SidebarMenuButton>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent side="bottom" align="start" sideOffset={4}>
                            <DropdownMenuLabel className="p-0 font-normal">
                                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                    <Avatar className="h-8 w-8 rounded-lg">
                                        {avatarUrl ? <AvatarImage src={avatarUrl} alt={name} /> : null}
                                        <AvatarFallback className="rounded-lg bg-primary/10 text-primary">
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                                        <span className="truncate font-semibold">{name}</span>
                                        <span className="truncate text-xs text-muted-foreground">
                                            {secondary}
                                        </span>
                                    </div>
                                </div>
                            </DropdownMenuLabel>

                            {isError ? (
                                <>
                                    <DropdownMenuSeparator />
                                    <div className="px-2 py-1.5 text-xs text-muted-foreground">
                                        Profil konnte nicht geladen werden.
                                    </div>
                                </>
                            ) : null}

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                                className="gap-2"
                                disabled={disabled}
                                onClick={() => openProfileDialog()}
                            >
                                <UserIcon className="size-4" />
                                Profileinstellungen
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                                className="gap-2"
                                disabled={disabled}
                                onClick={() => router.push("/settings")}
                            >
                                <Settings className="size-4" />
                                Einstellungen
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                                className="gap-2 text-destructive focus:text-destructive"
                                disabled={disabled}
                                onClick={handleLogout}
                            >
                                <LogOut className="size-4" />
                                <div className="font-medium">
                                    {isLoggingOut ? "Wird abgemeldet…" : "Abmelden"}
                                </div>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </SidebarMenuItem>
            </SidebarMenu>
        </>
    );
}
