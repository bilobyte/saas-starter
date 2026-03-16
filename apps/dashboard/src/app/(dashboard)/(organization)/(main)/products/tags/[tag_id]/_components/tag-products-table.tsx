"use client";

import { AdminProduct } from "@starter/types";
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    type ColumnDef,
} from "@tanstack/react-table";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { Package } from "lucide-react";
import { formatPriceFromCents } from "@/lib/utils/money";
import { Skeleton } from "@/components/ui/skeleton";
import StatusBadge from "@/components/common/status-badge";
import { PRODUCT_STATUS_BADGE_CONFIG } from "@/modules/catalog/constants";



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
                </div>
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
            const defaultVariant = variants.find((v) => v.is_default) ?? variants[0];
            return (
                <span className="font-mono text-xs">
                    {formatPriceFromCents(defaultVariant.base_price!.amount)}
                </span>
            );
        },
    },
    {
        id: "variants",
        header: "Varianten",
        cell: ({ row }) => {
            const count = row.original.variants?.length ?? 0;
            return (
                <span className="text-muted-foreground tabular-nums">
                    {count}
                </span>
            );
        },
    }
];

interface TagProductsTableProps {
    products: AdminProduct[];
    isLoading?: boolean;
}

export function TagProductsTable({ products, isLoading }: TagProductsTableProps) {
    const table = useReactTable({
        data: products,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <>
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-muted-foreground">
                    Produkte ({isLoading ? "…" : products.length})
                </h2>
            </div>

            <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
                                <TableHead key={header.id}>
                                    {header.isPlaceholder
                                        ? null
                                        : flexRender(header.column.columnDef.header, header.getContext())}
                                </TableHead>
                            ))}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Skeleton className="size-9 rounded-md" />
                                        <div className="space-y-1.5">
                                            <Skeleton className="h-3.5 w-32" />
                                            <Skeleton className="h-3 w-48" />
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell><Skeleton className="h-3.5 w-14" /></TableCell>
                                <TableCell><Skeleton className="h-3.5 w-6" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                            </TableRow>
                        ))
                    ) : products.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="h-32 text-center">
                                <div className="flex flex-col items-center gap-2">
                                    <Package className="size-8 text-muted-foreground/50" />
                                    <p className="text-sm text-muted-foreground">
                                        Keine Produkte mit diesem Tag
                                    </p>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (
                        table.getRowModel().rows.map((row) => (
                            <TableRow key={row.id}>
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id}>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </>
    );
}
