"use client";

import { useRouter } from "next/navigation";
import { type ColumnDef } from "@tanstack/react-table";
import { AdminProduct } from "@starter/types";
import { DataTable } from "@/components/common/data-table";
import { Badge } from "@/components/ui/badge";
import { Package } from "lucide-react";
import { formatPriceFromCents } from "@/lib/utils/money";
import { locationScopedHref } from "@/modules/location/utils";

interface LocationCategoryProductsTableProps {
    products: AdminProduct[];
    locationId: string;
}

export function LocationCategoryProductsTable({ products, locationId }: LocationCategoryProductsTableProps) {
    const router = useRouter();
    const columns: ColumnDef<AdminProduct>[] = [
        {
            accessorKey: "title",
            header: "Produkt",
            cell: ({ row }) => {
                const product = row.original;
                return (
                    <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50">
                            {product.image_url ? (
                                <img
                                    src={product.image_url}
                                    alt={product.title}
                                    className="size-9 rounded-md object-cover"
                                />
                            ) : (
                                <Package className="size-4 text-muted-foreground" />
                            )}
                        </div>
                        <div className="min-w-0">
                            <div className="font-medium truncate">{product.title}</div>
                        </div>
                    </div>
                );
            },
        },
        {
            id: "kind",
            header: "Typ",
            cell: ({ row }) => {
                return row.original.managed_by === "location" ? (
                    <Badge variant="outline">Lokal</Badge>
                ) : (
                    <Badge variant="secondary">Verwaltet</Badge>
                );
            },
        },
        {
            id: "price",
            header: "Preis",
            cell: ({ row }) => {
                const variants = row.original.variants;
                if (!variants || variants.length === 0) {
                    return <span className="text-muted-foreground">–</span>;
                }
                const defaultVariant = variants.find((variant) => variant.is_default) ?? variants[0];
                return (
                    <span className="font-mono text-xs">
                        {formatPriceFromCents(defaultVariant.base_price.amount)}
                    </span>
                );
            },
        },
        {
            id: "variants",
            header: "Varianten",
            cell: ({ row }) => (
                <span className="text-muted-foreground tabular-nums">
                    {row.original.variants?.length ?? 0}
                </span>
            ),
        },
    ];

    return (
        <DataTable
            data={products}
            columns={columns}
            emptyMessage="Keine Produkte in dieser Kategorie für diesen Standort"
            getRowClassName={() => "cursor-pointer"}
            onRowClick={(row) => {
                router.push(locationScopedHref(`/menu/products/${row.id}`, locationId));
            }}
        />
    );
}
