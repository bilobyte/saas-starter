import AdminLayout from "@/components/layout/admin-layout";
import SettingsSidebar from "./_components/sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
    return <AdminLayout sidebar={<SettingsSidebar />}>
        {children}
    </AdminLayout>;
}
