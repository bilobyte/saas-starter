"use client";

import { useMemo, useState } from "react";
import {
    type ColumnDef,
    type PaginationState,
} from "@tanstack/react-table";
import { useCategories, useProducts } from "@/modules/catalog/hooks/queries";
import { AdminProduct, AdminProductListParams, ManagedBy } from "@starter/types";
import { DataTable } from "@/components/common/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryFilter } from "./category-filter";
import { Building2, MapPin, Download, Plus, Upload, UtensilsCrossed } from "lucide-react";
import { formatPriceFromCents } from "@/lib/utils/money";
import CreateProductDialog from "../dialogs/create-product-dialog";
import { AddFromCatalogDrawer } from "../dialogs/add-from-catalog-drawer";
import { useRouter } from "next/navigation";
import { useLocationId } from "@/modules/location/hooks/use-location-id";
import { locationScopedHref } from "@/modules/location/utils";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StatusBadge from "@/components/common/status-badge";
import { PRODUCT_STATUS_BADGE_CONFIG } from "@/modules/catalog/constants";

const PAGE_SIZE = 20;

type ProductScope = "all" | ManagedBy;

export function ProductsTable() {
    const router = useRouter();
    const locationId = useLocationId();

    const [scope, setScope] = useState<ProductScope>("all");
    const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
    const [searchQuery, setSearchQuery] = useState("");
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [catalogDrawerOpen, setCatalogDrawerOpen] = useState(false);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: PAGE_SIZE,
    });

    const columns: ColumnDef<AdminProduct>[] = useMemo(() => [
        {
            id: "title",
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
                                <UtensilsCrossed className="size-4 text-muted-foreground" />
                            )}
                        </div>
                        <div className="min-w-0">
                            <span className="font-medium truncate">{product.title}</span>
                        </div>
                    </div>
                );
            },
        },
        {
            id: "managed_by",
            header: "Verwaltet von",
            cell: ({ row }) => {
                const managedBy = row.original.managed_by;
                return (
                    <Badge variant="outline" className="shrink-0 gap-1 text-xs">
                        {managedBy === "location" ? (
                            <MapPin className="size-3" />
                        ) : (
                            <Building2 className="size-3" />
                        )}
                        {managedBy === "location" ? "Lokal" : "Verwaltet"}
                    </Badge>
                );
            },
        },
        {
            id: "category",
            header: "Kategorie",
            cell: ({ row }) => {
                const category = row.original.category;
                if (!category) return <span className="text-muted-foreground">–</span>;
                return <Badge variant="outline">{category.name}</Badge>;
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
            cell: ({ row }) => {
                const count = row.original.variants?.length ?? 0;
                return (
                    <span className="text-muted-foreground tabular-nums">
                        {count}
                    </span>
                );
            },
        },
        {
            id: "status",
            header: "Status",
            cell: ({ row }) => {
                const config = PRODUCT_STATUS_BADGE_CONFIG[row.original.status];
                return <StatusBadge config={config} />;
            },
        },
    ], []);

    const params: AdminProductListParams = useMemo(() => ({
        include: ["category", "variants"],
        location_id: locationId,
    }), [locationId]);

    const { data, isLoading, isError } = useProducts(params);
    const { data: categories, isLoading: categoriesLoading } = useCategories({
        location_id: locationId,
    });

    const filterCategories = useMemo(() => {
        const relevant = categories ?? [];
        return relevant.filter((category) =>
            category.managed_by === "location" || category.product_count > 0
        );
    }, [categories]);

    const scopedProducts = useMemo(() => {
        const allProducts = data?.products ?? [];
        if (scope === "all") return allProducts;
        return allProducts.filter((product) => product.managed_by === scope);
    }, [data?.products, scope]);

    const filteredProducts = useMemo(() => {
        if (!categoryId) return scopedProducts;
        return scopedProducts.filter((product) => product.category_id === categoryId);
    }, [categoryId, scopedProducts]);

    const paginatedProducts = useMemo(() => {
        const start = pagination.pageIndex * pagination.pageSize;
        const end = start + pagination.pageSize;
        return filteredProducts.slice(start, end);
    }, [filteredProducts, pagination.pageIndex, pagination.pageSize]);

    const total = filteredProducts.length;
    const pageCount = Math.max(1, Math.ceil(total / pagination.pageSize));

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <p className="text-sm text-muted-foreground">
                    Produkte konnten nicht geladen werden.
                </p>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => window.location.reload()}>
                    Erneut versuchen
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <Tabs value={scope} onValueChange={(value) => {
                setScope(value as ProductScope);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
            }}>
                <TabsList>
                    <TabsTrigger value="all">Alle Produkte</TabsTrigger>
                    <TabsTrigger value="location">
                        <MapPin />
                        Lokal
                    </TabsTrigger>
                    <TabsTrigger value="organization">
                        <Building2 />
                        Verwaltet
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            <CategoryFilter
                categories={filterCategories}
                value={categoryId}
                onChange={(id) => {
                    setCategoryId(id);
                    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
                isLoading={categoriesLoading}
            />

            <DataTable
                data={paginatedProducts}
                columns={columns}
                isLoading={isLoading}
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
                getRowClassName={() => "cursor-pointer"}
                onRowClick={(row) => {
                    router.push(locationScopedHref(`/menu/products/${row.id}`, locationId));
                }}
                emptyMessage={
                    scope === "location"
                        ? "Keine lokalen Produkte vorhanden"
                        : scope === "organization"
                            ? "Keine organisationsverwalteten Produkte für diesen Standort"
                            : "Noch keine Produkte vorhanden"
                }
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
                        <Button variant="outline" onClick={() => setCatalogDrawerOpen(true)}>
                            <Building2 className="size-4" />
                            Aus Katalog hinzufügen
                        </Button>
                        <Button onClick={() => setCreateDialogOpen(true)}>
                            <Plus className="size-4" />
                            Produkt erstellen
                        </Button>
                    </div>
                }
            />

            <CreateProductDialog
                open={createDialogOpen}
                onOpenChange={setCreateDialogOpen}
                locationId={locationId}
            />

            <AddFromCatalogDrawer
                open={catalogDrawerOpen}
                onOpenChange={setCatalogDrawerOpen}
            />
        </div>
    );
}
