"use client";

import { MediaPage } from "@/modules/assets";
import { useLocationId } from "@/modules/location/hooks/use-location-id";

export default function LocationMediaPage() {
    const locationId = useLocationId();
    return <MediaPage scope="location" locationId={locationId} />;
}