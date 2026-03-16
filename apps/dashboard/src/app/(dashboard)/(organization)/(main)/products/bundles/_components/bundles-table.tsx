"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { useDeleteBundle } from "@/modules/catalog/hooks/mutations";
import { usePrompt } from "@/hooks/use-prompt";
import { AdminBundle } from "@starter/types";
import { DataTable, type DataTableRowAction } from "@/components/common/data-table";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, Package, Globe, MapPin } from "lucide-react";
import { BundleDialog } from "./bundle-dialog";
import { formatPriceFromCents } from "@/lib/utils/money";
import StatusBadge from "@/components/common/status-badge";
import { IS_ACTIVE_BADGE_CONFIG } from "@/modules/catalog/constants";

const columns: ColumnDef<AdminBundle>[] = [
    {
        accessorKey: "name",
        header: "Menü",
        cell: ({ row }) => {
            const bundle = row.original;
            const productCount = (bundle.components ?? []).reduce(
                (acc, comp) => acc + (comp.items?.length ?? 0),
                0
            );
            return (
                <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50">
                        <Package className="size-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                        <div className="font-medium truncate">{bundle.name}</div>
                        <div className="text-xs text-muted-foreground">
                            {productCount} {productCount === 1 ? "Produkt" : "Produkte"}
                        </div>
                    </div>
                </div>
            );
        },
    },
    {
        id: "scope",
        header: "Bereich",
        cell: ({ row }) => {
            const scope = row.original.scope;
            return (
                <Badge variant="outline" className="gap-1">
                    {scope === "org" ? (
                        <>
                            <Globe className="size-3" />
                            Organisation
                        </>
                    ) : (
                        <>
                            <MapPin className="size-3" />
                            Lokal
                        </>
                    )}
                </Badge>
            );
        },
    },
    {
        id: "price",
        header: "Preis",
        cell: ({ row }) => {
            const { price_mode, price_amount } = row.original;
            if (price_mode === "COMPUTED") {
                return <span className="text-sm text-muted-foreground">Berechnet</span>;
            }
            return <span className="font-mono text-sm">{formatPriceFromCents(price_amount ?? 0)}</span>;
        },
    },
    {
        id: "products",
        header: "Produkte",
        cell: ({ row }) => {
            const components = row.original.components ?? [];
            const allItems = components.flatMap((comp) => comp.items ?? []);
            if (allItems.length === 0) {
                return <span className="text-muted-foreground text-sm">—</span>;
            }
            const shown = allItems.slice(0, 3);
            const rest = allItems.length - shown.length;
            return (
                <div className="flex flex-wrap gap-1">
                    {shown.map((item) => (
                        <Badge key={item.product_id} variant="secondary" className="text-xs font-normal">
                            {item.product?.title ?? "Unbekannt"}
                        </Badge>
                    ))}
                    {rest > 0 && (
                        <Badge variant="secondary" className="text-xs font-normal opacity-60">
                            +{rest}
                        </Badge>
                    )}
                </div>
            );
        },
    },
    {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
            const isActive = row.original.is_active;
            const config = IS_ACTIVE_BADGE_CONFIG[isActive ? "true" : "false"];
            return <StatusBadge config={config} />;
        },
    },
];

interface BundlesTableProps {
    bundles: AdminBundle[];
    isLoading?: boolean;
}

export function BundlesTable({ bundles, isLoading }: BundlesTableProps) {
    const router = useRouter();
    const deleteBundle = useDeleteBundle();
    const prompt = usePrompt();
    const [searchQuery, setSearchQuery] = useState("");
    const [editBundle, setEditBundle] = useState<AdminBundle | undefined>();

    const handleDelete = async (bundle: AdminBundle) => {
        const confirmed = await prompt({
            title: "Menü löschen",
            description: `Du bist dabei das Menü "${bundle.name}" zu löschen. Alle zugehörigen Komponenten werden ebenfalls gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.`,
            confirmText: "Löschen",
        });

        if (confirmed) {
            deleteBundle.mutate(bundle.id);
        }
    };

    const rowActions: DataTableRowAction<AdminBundle>[] = [
        {
            id: "edit",
            label: "Bearbeiten",
            icon: <Pencil className="size-4" />,
            onSelect: (row) => setEditBundle(row),
        },
        {
            id: "delete",
            label: "Löschen",
            icon: <Trash2 className="size-4" />,
            variant: "destructive",
            separatorBefore: true,
            onSelect: handleDelete,
        },
    ];

    return (
        <>
            <DataTable
                data={bundles}
                columns={columns}
                isLoading={isLoading}
                loadingRowCount={4}
                emptyMessage="Noch keine Menüs vorhanden"
                search={{
                    placeholder: "Menüs nach Name suchen...",
                    value: searchQuery,
                    onChange: setSearchQuery,
                    filterFn: (row, query) =>
                        row.name.toLowerCase().includes(query.trim().toLowerCase()),
                }}
                onRowClick={(row) => {
                    router.push(`/products/bundles/${row.id}`);
                }}
                getRowClassName={() => "cursor-pointer"}
                rowActions={{
                    items: rowActions,
                }}
            />

            <BundleDialog
                open={!!editBundle}
                onOpenChange={(open) => {
                    if (!open) setEditBundle(undefined);
                }}
                bundle={editBundle}
            />
        </>
    );
}
