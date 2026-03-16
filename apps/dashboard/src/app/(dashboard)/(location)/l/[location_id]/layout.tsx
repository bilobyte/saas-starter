import LocationSetter from "./location-setter";
import { validateLocationAccess } from "@/modules/auth/guards/validate-location-access";
import { LastVisitedRouteTracker } from "@/components/common/last-visited-tracker";
import { getStorageKeyLastVisitedRouteLoc } from "@/lib/constants";

type Props = {
    children: React.ReactNode;
    params: Promise<{ location_id: string }>;
}

export default async function Layout({ children, params }: Props) {
    const { location_id } = await params;

    await validateLocationAccess(location_id);

    return (
        <LocationSetter>
            <LastVisitedRouteTracker storageKey={getStorageKeyLastVisitedRouteLoc(location_id)}>
                {children}
            </LastVisitedRouteTracker>
        </LocationSetter>
    );
}
