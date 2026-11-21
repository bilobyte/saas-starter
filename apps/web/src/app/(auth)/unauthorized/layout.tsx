import { validateAdminAccess } from "@/modules/auth/guards/validate-admin-access";
import { redirect } from "next/navigation";

export default async function Layout({ children }: { children: React.ReactNode; }) {
    const has_access = await validateAdminAccess({ no_redirect: true })
    if (has_access) redirect("/")
    return children
}
