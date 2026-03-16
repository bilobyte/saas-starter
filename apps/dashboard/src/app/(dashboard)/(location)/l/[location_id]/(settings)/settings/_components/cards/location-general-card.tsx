"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EditLocationGeneralDrawer } from "../edit-location-general-drawer";
import { DetailsCard, DetailsCardRow, DetailsCardSkeleton } from "@/components/common/details-card";
import { useLocation } from "@/modules/location/hooks/queries";
import { useLocationId } from "@/modules/location/hooks/use-location-id";
import { Pencil } from "lucide-react";
import StatusBadge from "@/components/common/status-badge";
import { LOCATION_STATUS_BADGE_CONFIG } from "@/modules/location/constants";


export function LocationGeneralCard() {
    const [editOpen, setEditOpen] = useState(false);
    const locationId = useLocationId()
    const { data: location, isLoading, isError } = useLocation(locationId);

    if (isLoading || !location) {
        if (!isError) {
            return <DetailsCardSkeleton rows={6} />;
        }
    }

    if (isError || !location) {
        return (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
                <p className="text-sm text-muted-foreground">
                    Standort konnte nicht geladen werden.
                </p>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => window.location.reload()}>
                    Erneut versuchen
                </Button>
            </div>
        );
    }

    return (
        <>
            <DetailsCard
                title="Standort"
                description="Bescheiben irgendwas"
                menuItems={[
                    {
                        label: "Bearbeiten", icon: Pencil, onClick() {
                            setEditOpen(true)
                        },
                    }
                ]}
            >
                <DetailsCardRow label="Name" value={location.name} />
                <DetailsCardRow
                    label="Status"
                    value={
                        <StatusBadge config={
                            location.is_active ?
                                LOCATION_STATUS_BADGE_CONFIG["active"]
                                : LOCATION_STATUS_BADGE_CONFIG["inactive"]
                        } />
                    }
                />
                <DetailsCardRow
                    label="Adresse"
                    value={
                        <div className="space-y-1">
                            <div>{location.address_line1}</div>
                            {location.address_line2 && <div>{location.address_line2}</div>}
                            <div>
                                {location.postal_code} {location.city}
                            </div>
                            <div>{location.country}</div>
                        </div>
                    }
                />
                <DetailsCardRow label="Ländercode" value={location.country_code} />
                <DetailsCardRow label="Währung" value={location.currency_code} />
                <DetailsCardRow label="Zeitzone" value={location.timezone} />
            </DetailsCard>

            <EditLocationGeneralDrawer
                location={location}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </>
    );
}
