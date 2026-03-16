import DashboardLayout from "@/components/layout/dashboard-layout";
import SettingsSidebar from "./_components/sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
    return <DashboardLayout sidebar={<SettingsSidebar />}>
        {children}
    </DashboardLayout>;
}
