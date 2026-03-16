"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Bell, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import TopbarBreadcrumbs from "./topbar-breadcrumbs";

const TopBar = () => {

    return (
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4 top-0 bg-background z-10">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-2 my-auto h-6" />
            <TopbarBreadcrumbs />
            <div className="ml-auto flex items-center gap-2">
                <div className="relative hidden md:block">
                    <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Suchen..."
                        className="h-9 w-[200px] pl-8 lg:w-[260px]"
                    />
                </div>
                <Button variant="ghost" size="icon" aria-label="Benachrichtigungen">
                    <Bell className="h-4 w-4" />
                </Button>
            </div>
        </header>
    );
}

export default TopBar;