import DashboardLayout from "@/components/layout/dashboard-layout";
import LocationMainSidebar from "./_components/sidebar";

export default async function Layout({ children }: { children: React.ReactNode; }) {
    return <DashboardLayout sidebar={<LocationMainSidebar />}>
        {children}
    </DashboardLayout>;
}