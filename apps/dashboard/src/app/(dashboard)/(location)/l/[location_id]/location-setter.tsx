"use client"

import { useLocationId } from "@/modules/location/hooks/use-location-id";
import { setLocationCookie } from "@/modules/location/utils";

// todo: i dont like this. but for now its okay

export default function LocationSetter({ children }: { children: React.ReactNode }) {
    const locationId = useLocationId();
    setLocationCookie(locationId)
    return <>{children}</>;
}