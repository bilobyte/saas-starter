"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { BreadcrumbsProvider } from "@/components/layout/breadcrumbs/breadcrumbs-context";
import TopBar from "@/components/layout/top-bar";

interface DashboardLayoutProps {
    children: React.ReactNode;
    sidebar: React.ReactNode;
}
/**
 * Use this in layout.tsx
*/
const DashboardLayout = ({ children, sidebar }: DashboardLayoutProps) => {
    return (
        <BreadcrumbsProvider>
            <SidebarProvider>
                <div className="flex h-screen w-full overflow-hidden">
                    {sidebar}
                    <SidebarInset className="flex flex-col overflow-hidden">
                        <TopBar />
                        <main className="flex flex-1 flex-col overflow-y-auto">
                            {children}
                        </main>
                    </SidebarInset>
                </div>
            </SidebarProvider>
        </BreadcrumbsProvider>
    );
}

export default DashboardLayout;