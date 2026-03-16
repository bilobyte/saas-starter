import DashboardLayout from "@/components/layout/dashboard-layout";
import LocationSettingsSidebar from "./_components/sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
    return <DashboardLayout sidebar={<LocationSettingsSidebar />}>
        {children}
    </DashboardLayout>
}