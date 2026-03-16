"use client";

import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    type ColumnDef,
} from "@tanstack/react-table";
import { useDeleteCategoryDefinition } from "@/modules/catalog/hooks/mutations";
import { usePrompt } from "@/hooks/use-prompt";
import { AdminCategoryDefinition } from "@starter/types";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FolderOpen, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { CATEGORY_KINDS } from "@/modules/catalog/constants";
import { useRouter } from "next/navigation";
import Link from "next/link";

function getKindConfig(kind: string) {
    return CATEGORY_KINDS.find((k) => k.value === kind);
}

const columns: ColumnDef<AdminCategoryDefinition>[] = [
    {
        accessorKey: "name",
        header: "Kategorie",
        cell: ({ row }) => {
            const category = row.original;
            const kindConfig = getKindConfig(category.kind);
            const Icon = kindConfig?.icon;

            return (
                <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50">
                        {Icon ? (
                            <Icon className="size-4 text-muted-foreground" />
                        ) : (
                            <FolderOpen className="size-4 text-muted-foreground" />
                        )}
                    </div>
                    <Link href={`/products/categories/${category.id}`} className="min-w-0 hover:underline">
                        <div className="font-medium truncate">{category.name}</div>
                    </Link>
                </div>
            );
        },
    },
    {
        accessorKey: "kind",
        header: "Art",
        cell: ({ row }) => {
            const kindConfig = getKindConfig(row.original.kind);
            return (
                <Badge variant="outline">
                    {kindConfig?.label ?? row.original.kind}
                </Badge>
            );
        },
    },
    {
        id: "products",
        header: "Produkte",
        cell: ({ row }) => {
            const count = row.original.product_definitions?.length ?? 0;
            return (
                <span className="text-muted-foreground tabular-nums">
                    {count} {count == 1 ? "Produkt" : "Produkte"}
                </span>
            );
        },
    },
    {
        id: "actions",
        header: "",
        cell: ({ row }) => <CategoryActions category={row.original} />,
    },
];

function CategoryActions({ category }: { category: AdminCategoryDefinition }) {
    const router = useRouter();
    const deleteCategory = useDeleteCategoryDefinition();
    const prompt = usePrompt();

    const handleDelete = async (e: React.MouseEvent) => {
        e.stopPropagation();
        const confirmed = await prompt({
            title: "Kategorie löschen",
            description: `Du bist dabei die Kategorie "${category.name}" zu löschen. Diese Aktion kann nicht rückgängig gemacht werden.`,
            confirmText: "Löschen",
        });

        if (confirmed) {
            deleteCategory.mutate(category.id);
        }
    };

    return (
        <div className="flex justify-end">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon-xs"
                        className="text-muted-foreground"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <MoreHorizontal className="size-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem
                        onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/products/categories/${category.id}`);
                        }}
                    >
                        <Pencil />
                        Bearbeiten
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        variant="destructive"
                        onClick={handleDelete}
                        disabled={deleteCategory.isPending}
                    >
                        <Trash2 />
                        Löschen
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}

interface CategoryDefinitionsTableProps {
    categories: AdminCategoryDefinition[];
    isLoading?: boolean;
}

export function CategoryDefinitionsTable({ categories, isLoading }: CategoryDefinitionsTableProps) {
    const router = useRouter();

    const table = useReactTable({
        data: categories,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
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
                    Array.from({ length: 4 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Skeleton className="size-9 rounded-md" />
                                    <Skeleton className="h-3.5 w-28" />
                                </div>
                            </TableCell>
                            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                            <TableCell><Skeleton className="h-3.5 w-6" /></TableCell>
                            <TableCell />
                        </TableRow>
                    ))
                ) : table.getRowModel().rows.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={columns.length} className="h-32 text-center">
                            <div className="flex flex-col items-center gap-2">
                                <FolderOpen className="size-8 text-muted-foreground/50" />
                                <p className="text-sm text-muted-foreground">
                                    Noch keine Kategorien vorhanden
                                </p>
                            </div>
                        </TableCell>
                    </TableRow>
                ) : (
                    table.getRowModel().rows.map((row) => (
                        <TableRow
                            key={row.id}
                            className="cursor-pointer"
                            onClick={() => router.push(`/products/categories/${row.original.id}`)}
                        >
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
    );
}
