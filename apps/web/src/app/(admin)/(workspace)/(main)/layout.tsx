import AdminLayout from "@/components/layout/admin-layout";
import MainSidebar from "./_components/sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
    return <AdminLayout sidebar={<MainSidebar />}>
        {children}
    </AdminLayout>;
}
