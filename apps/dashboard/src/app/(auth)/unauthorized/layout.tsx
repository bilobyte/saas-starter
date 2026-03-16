import { validateDashboardAccess } from "@/modules/auth/guards/validate-dashboard-access";
import { redirect } from "next/navigation";

export default async function Layout({ children }: { children: React.ReactNode; }) {
    const has_access = await validateDashboardAccess({ no_redirect: true })
    if (has_access) redirect("/")
    return children
}