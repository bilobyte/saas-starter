"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { useLocations } from "@/modules/location/hooks/queries";
import { AdminLocation } from "@starter/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import StatusBadge from "@/components/common/status-badge";
import { LOCATION_STATUS_BADGE_CONFIG } from "@/modules/location/constants";
import { DataTable } from "@/components/common/data-table";
import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import { CreateLocationDialog } from "./create-location-dialog";

const columns: ColumnDef<AdminLocation>[] = [
    {
        accessorKey: "name",
        header: "Standort",
        cell: ({ row }) => {
            const location = row.original;
            return (
                <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50">
                        <MapPin className="size-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                        <Link href={`/l/${location.id}/settings`}>
                            <div className="font-medium truncate hover:underline">{location.name}</div>
                        </Link>
                        <div className="text-muted-foreground text-xs truncate">
                            {location.address_line1}
                        </div>
                    </div>
                </div>
            );
        },
    },
    {
        id: "city",
        header: "Stadt",
        cell: ({ row }) => {
            const { postal_code, city } = row.original;
            return (
                <span className="text-muted-foreground">
                    {postal_code} {city}
                </span>
            );
        },
    },
    {
        accessorKey: "country",
        header: "Land",
        cell: ({ row }) => (
            <span className="text-muted-foreground">{row.original.country}</span>
        ),
    },
    {
        accessorKey: "currency_code",
        header: "Wahrung",
        cell: ({ row }) => (
            <Badge variant="outline">{row.original.currency_code}</Badge>
        ),
    },
    {
        accessorKey: "is_active",
        header: "Status",
        cell: ({ row }) => {
            const active = row.original.is_active;
            const config = LOCATION_STATUS_BADGE_CONFIG[active ? "active" : "inactive"];
            return <StatusBadge config={config} />;
        },
    },
];


export function LocationsTable() {
    const { data: locations, isLoading, isError } = useLocations();
    const router = useRouter();
    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    return (
        <>
            <DataTable
                data={locations ?? []}
                columns={columns}
                isLoading={isLoading}
                isError={isError}
                errorMessage="Standorte konnten nicht geladen werden."
                onRetry={() => window.location.reload()}
                search={{
                    placeholder: "Standorte suchen...",
                }}
                onRowClick={(location) => router.push(`/l/${location.id}/settings`)}
                emptyMessage="Noch keine Standorte vorhanden"
                rowActions={{
                    items: (location) => [
                        {
                            id: "edit",
                            label: "Bearbeiten",
                            icon: <Pencil className="mr-2 size-4" />,
                            onSelect: () => router.push(`/l/${location.id}/settings`),
                        },
                    ],
                }}
                toolbar={
                    <Button size="sm" className="gap-2" onClick={() => setCreateDialogOpen(true)}>
                        <Plus className="size-4" />
                        Standort hinzufügen
                    </Button>
                }
            />
            <CreateLocationDialog
                open={createDialogOpen}
                onOpenChange={setCreateDialogOpen}
            />
        </>
    );
}
