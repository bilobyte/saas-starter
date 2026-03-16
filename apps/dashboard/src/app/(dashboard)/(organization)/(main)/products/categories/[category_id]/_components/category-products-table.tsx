"use client";

import { AdminProductDefinition } from "@starter/types";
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

import { Button } from "@/components/ui/button";
import { Package, PlusIcon } from "lucide-react";
import { formatPriceFromCents } from "@/lib/utils/money";
import Link from "next/link";

const columns: ColumnDef<AdminProductDefinition>[] = [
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
                        <Link href={`/products/${product.id}`} className="hover:underline">
                            <div className="font-medium truncate">{product.title}</div>
                        </Link>
                    </div>
                </div>
            );
        },
    },
    {
        id: "price",
        header: "Preis",
        cell: ({ row }) => {
            const variants = row.original.variant_definitions;
            if (!variants || variants.length === 0) {
                return <span className="text-muted-foreground">–</span>;
            }
            const defaultVariant = variants.find((v) => v.is_default) ?? variants[0];
            return (
                <span className="font-mono text-xs">
                    {formatPriceFromCents(defaultVariant.price.amount)}
                </span>
            );
        },
    },
    {
        id: "variants",
        header: "Varianten",
        cell: ({ row }) => {
            const count = row.original.variant_definitions?.length ?? 0;
            return (
                <span className="text-muted-foreground tabular-nums">
                    {count}
                </span>
            );
        },
    }
];

interface CategoryProductsTableProps {
    products: AdminProductDefinition[];
}

export function CategoryProductsTable({ products }: CategoryProductsTableProps) {
    const table = useReactTable({
        data: products,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <>
            <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-muted-foreground">
                    Produkte ({products.length})
                </h2>
                <Button variant="outline" size="sm">
                    <PlusIcon className="size-4" />
                    Hinzufügen
                </Button>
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
                    {products.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="h-32 text-center">
                                <div className="flex flex-col items-center gap-2">
                                    <Package className="size-8 text-muted-foreground/50" />
                                    <p className="text-sm text-muted-foreground">
                                        Keine Produkte in dieser Kategorie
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
