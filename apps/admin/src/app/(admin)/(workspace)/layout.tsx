import { validateAdminAccess } from "@/modules/auth/guards/validate-admin-access";
import { LastVisitedRouteTracker } from "@/components/common/last-visited-tracker";
import { STORAGE_KEY_LAST_VISITED_ROUTE_ADMIN } from "@/lib/constants";

type Props = {
    children: React.ReactNode;
}

export default async function Layout({ children }: Props) {
    await validateAdminAccess();
    return (
        <LastVisitedRouteTracker storageKey={STORAGE_KEY_LAST_VISITED_ROUTE_ADMIN}>
            {children}
        </LastVisitedRouteTracker>
    );
}
