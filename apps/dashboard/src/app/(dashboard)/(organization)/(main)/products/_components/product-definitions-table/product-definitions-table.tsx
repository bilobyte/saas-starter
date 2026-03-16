"use client";

import { useMemo, useState } from "react";
import { type ColumnDef, type PaginationState } from "@tanstack/react-table";
import {
    AdminProductDefinition,
    AdminProductDefinitionListParams,
} from "@starter/types";
import { useCategoryDefinitions, useProductDefinitions } from "@/modules/catalog/hooks/queries";
import { DataTable } from "@/components/common/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryFilter } from "./category-filter";
import { Package, Download, Plus, Upload } from "lucide-react";
import { formatPriceFromCents } from "@/lib/utils/money";
import { useRouter } from "next/navigation";
import CreateProductDefinitionDialog from "../dialogs/create-product-definition-dialog";

const PAGE_SIZE = 20;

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
                    <div className="font-medium truncate">{product.title}</div>
                </div>
            );
        },
    },
    {
        accessorKey: "category_definition",
        header: "Kategorie",
        cell: ({ row }) => {
            const category = row.original.category_definition;
            if (!category) return <span className="text-muted-foreground">–</span>;
            return <Badge variant="outline">{category.name}</Badge>;
        },
    },
    {
        id: "price",
        header: "Preis",
        cell: ({ row }) => {
            const variants = row.original.variant_definitions;
            if (!variants?.length) {
                return <span className="text-muted-foreground">–</span>;
            }

            const defaultVariant = variants.find((variant) => variant.is_default) ?? variants[0];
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
            return <span className="text-muted-foreground tabular-nums">{count}</span>;
        },
    },
];

export function ProductDefinitionsTable() {
    const router = useRouter();

    const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
    const [searchQuery, setSearchQuery] = useState("");
    const [createOpen, setCreateOpen] = useState(false);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: PAGE_SIZE,
    });

    const params: AdminProductDefinitionListParams = useMemo(() => ({
        filter: {
            managed_by: "organization",
            category_id: categoryId,
        },
        include: ["variants", "category"],
        limit: pagination.pageSize,
        offset: pagination.pageIndex * pagination.pageSize,
    }), [categoryId, pagination.pageIndex, pagination.pageSize]);

    const { data, isLoading, isError } = useProductDefinitions(params);
    const { data: categories, isLoading: categoriesLoading } = useCategoryDefinitions({
        include: ["product_definitions"],
        filter: { managed_by: "organization" },
    });

    const productDefinitions = data?.product_definitions ?? [];
    const total = data?.total ?? 0;
    const pageCount = Math.ceil(total / pagination.pageSize);

    return (
        <div className="space-y-4">
            <CategoryFilter
                categories={categories ?? []}
                value={categoryId}
                onChange={(value) => {
                    setCategoryId(value);
                    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
                isLoading={categoriesLoading}
            />

            <DataTable
                data={productDefinitions}
                columns={columns}
                isLoading={isLoading}
                isError={isError}
                onRetry={() => window.location.reload()}
                loadingRowCount={5}
                search={{
                    placeholder: "Produkte nach Name suchen...",
                    value: searchQuery,
                    onChange: (value) => {
                        setSearchQuery(value);
                        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                    },
                    filterFn: (row, query) => row.title.toLowerCase().includes(query.trim().toLowerCase()),
                }}
                emptyMessage={
                    categoryId
                        ? "Keine Produktdefinitionen in dieser Kategorie"
                        : "Noch keine Produktdefinitionen vorhanden"
                }
                getRowClassName={() => "cursor-pointer"}
                onRowClick={(row) => {
                    router.push(`/products/${row.id}`);
                }}
                pagination={{
                    pageIndex: pagination.pageIndex,
                    pageSize: pagination.pageSize,
                    pageCount,
                    total,
                    onPaginationChange: setPagination,
                }}
                toolbar={
                    <div className="ml-auto flex flex-wrap items-center gap-2">
                        <Button variant="outline">
                            <Upload className="size-4" />
                            Import
                        </Button>
                        <Button variant="outline">
                            <Download className="size-4" />
                            Export
                        </Button>
                        <Button onClick={() => setCreateOpen(true)}>
                            <Plus className="size-4" />
                            Produkt erstellen
                        </Button>
                    </div>
                }
            />

            <CreateProductDefinitionDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
            />
        </div>
    );
}
