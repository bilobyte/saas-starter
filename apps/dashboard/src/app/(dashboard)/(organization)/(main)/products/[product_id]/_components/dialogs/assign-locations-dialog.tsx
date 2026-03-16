"use client";

import { useEffect, useMemo, useState } from "react";
import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import type { AdminLocation, AdminProduct } from "@starter/types";
import { useLocations } from "@/modules/location/hooks/queries";
import { useSyncProductLocations } from "@/modules/catalog/hooks/mutations";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/common/data-table";
import { Loader2, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface EditLocationsDialogProps {
    product: AdminProduct;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const columns: ColumnDef<AdminLocation>[] = [
    {
        accessorKey: "name",
        header: "Standort",
        cell: ({ row }) => (
            <div className="flex items-center gap-2">
                <MapPin className="size-3.5 text-muted-foreground" />
                <span className="font-medium">{row.original.name}</span>
            </div>
        ),
    },
    {
        accessorKey: "city",
        header: "Stadt",
    },
    {
        accessorKey: "is_active",
        header: "Status",
        cell: ({ row }) => (
            <Badge variant="outline">
                {row.original.is_active ? "Aktiv" : "Inaktiv"}
            </Badge>
        ),
    },
];

export function AssignLocationsDialog({
    product,
    open,
    onOpenChange,
}: EditLocationsDialogProps) {
    const { data: locations = [] } = useLocations();
    const syncLocations = useSyncProductLocations();
    const assignedLocationIds = useMemo(() => {
        return new Set(
            (product.location_listings ?? []).map((l) => l.location_id)
        );
    }, [product.location_listings]);

    const initialSelection = useMemo(() => {
        const state: RowSelectionState = {};
        for (const loc of locations) {
            if (assignedLocationIds.has(loc.id)) {
                state[loc.id] = true;
            }
        }
        return state;
    }, [locations, assignedLocationIds]);

    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

    useEffect(() => {
        if (open) {
            setRowSelection(initialSelection);
        }
    }, [open, initialSelection]);

    const handleSave = async () => {
        const selectedLocationIds = Object.entries(rowSelection)
            .filter(([, selected]) => selected)
            .map(([id]) => id);

        await syncLocations.mutateAsync({
            productId: product.id,
            locationIds: selectedLocationIds,
        });

        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <Dialog.Content variant="full">
                <Dialog.Header>
                    <Dialog.Title>Standorte verwalten</Dialog.Title>
                    <Dialog.Description>
                        Wähle die Standorte, an denen dieses Produkt verkauft werden soll.
                    </Dialog.Description>
                </Dialog.Header>

                <Dialog.Body>
                    <DataTable
                        data={locations}
                        columns={columns}
                        search={{ placeholder: "Standort suchen..." }}
                        rowSelection={{
                            state: rowSelection,
                            onChange: setRowSelection,
                            getRowId: (row) => row.id,
                        }}
                        sorting
                        emptyMessage="Keine Standorte vorhanden."
                    />
                </Dialog.Body>

                <Dialog.Footer>
                    <Dialog.Close asChild>
                        <Button variant="outline" type="button">
                            Abbrechen
                        </Button>
                    </Dialog.Close>
                    <Button onClick={handleSave} disabled={syncLocations.isPending}>
                        {syncLocations.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                        Speichern
                    </Button>
                </Dialog.Footer>
            </Dialog.Content>
        </Dialog>
    );
}
