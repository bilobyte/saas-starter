import { validateDashboardAccess } from "@/modules/auth/guards/validate-dashboard-access";
import { LastVisitedRouteTracker } from "@/components/common/last-visited-tracker";
import { STORAGE_KEY_LAST_VISITED_ROUTE_DASHBOARD } from "@/lib/constants";

type Props = {
    children: React.ReactNode;
}

export default async function Layout({ children }: Props) {
    await validateDashboardAccess();
    return (
        <LastVisitedRouteTracker storageKey={STORAGE_KEY_LAST_VISITED_ROUTE_DASHBOARD}>
            {children}
        </LastVisitedRouteTracker>
    );
}
