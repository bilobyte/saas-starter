"use client";

import { useMemo, useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { Building2, FolderOpen, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { AdminCategory, ManagedBy } from "@starter/types";
import { useCategories } from "@/modules/catalog/hooks/queries";
import { useDeleteCategory } from "@/modules/catalog/hooks/mutations";
import { usePrompt } from "@/hooks/use-prompt";
import { useLocationId } from "@/modules/location/hooks/use-location-id";
import { CATEGORY_KINDS } from "@/modules/catalog/constants";
import { CreateCategoryDialog } from "@/modules/catalog/components/dialogs/create-category-dialog";
import { locationScopedHref } from "@/modules/location/utils";
import { DataTable } from "@/components/common/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EditCategoryDrawer } from "@/modules/catalog/components/drawers/edit-category-drawer";

type CategoryScope = "all" | ManagedBy;

function getKindLabel(kind: string) {
    return CATEGORY_KINDS.find((item) => item.value === kind)?.label ?? kind;
}

export function LocationCategoriesTable() {
    const locationId = useLocationId();
    const router = useRouter();
    const prompt = usePrompt();
    const deleteCategory = useDeleteCategory();

    const [scope, setScope] = useState<CategoryScope>("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [createOpen, setCreateOpen] = useState(false);
    const [editCategory, setEditCategory] = useState<AdminCategory | undefined>(undefined);

    const { data: categories, isLoading, isError } = useCategories({
        location_id: locationId,
    });

    const scopedCategories = useMemo(() => {
        const relevant = categories ?? [];

        if (scope === "organization") {
            return relevant.filter((category) => category.managed_by === "organization");
        }
        if (scope === "location") {
            return relevant.filter((category) => category.managed_by === "location");
        }
        return relevant;
    }, [categories, scope]);

    const handleDelete = async (category: AdminCategory) => {
        if (category.managed_by === "organization") return;

        const confirmed = await prompt({
            title: "Kategorie löschen",
            description: `Du bist dabei die Kategorie "${category.name}" zu löschen. Diese Aktion kann nicht rückgängig gemacht werden.`,
            confirmText: "Löschen",
            cancelText: "Abbrechen",
            variant: "destructive",
        });

        if (!confirmed) return;
        deleteCategory.mutate(category.id);
    };

    const columns: ColumnDef<AdminCategory>[] = useMemo(() => [
        {
            accessorKey: "name",
            header: "Kategorie",
            cell: ({ row }) => {
                const category = row.original;
                return (
                    <div className="flex max-w-xs items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50">
                            <FolderOpen className="size-4 text-muted-foreground" />
                        </div>
                        <div className="font-medium truncate">{category.name}</div>
                    </div>
                );
            },
        },
        {
            accessorKey: "managed_by",
            header: "Verwaltet",
            cell: ({ row }) => (
                row.original.managed_by === "location" ? (
                    <Badge variant="outline" className="shrink-0 gap-1 text-xs">
                        <MapPin className="size-3" />
                        Lokal
                    </Badge>
                ) : (
                    <Badge variant="secondary" className="shrink-0 gap-1 text-xs">
                        <Building2 className="size-3" />
                        Verwaltet
                    </Badge>
                )
            ),
        },
        {
            accessorKey: "kind",
            header: "Art",
            cell: ({ row }) => (
                <Badge variant="outline">{getKindLabel(row.original.kind)}</Badge>
            ),
        },
        {
            accessorKey: "visibility",
            header: "Sichtbarkeit",
            cell: ({ row }) => (
                <Badge variant={row.original.visibility === "visible" ? "secondary" : "outline"}>
                    {row.original.visibility === "visible" ? "Sichtbar" : "Versteckt"}
                </Badge>
            ),
        },
        {
            id: "products",
            header: "Produkte",
            cell: ({ row }) => {
                const count = row.original.product_count;
                return (
                    <span className="text-muted-foreground tabular-nums">
                        {count} {count === 1 ? "Produkt" : "Produkte"}
                    </span>
                );
            },
        },
    ], []);

    return (
        <div className="space-y-4">
            <Tabs value={scope} onValueChange={(value) => setScope(value as CategoryScope)}>
                <TabsList>
                    <TabsTrigger value="all">Alle Kategorien</TabsTrigger>
                    <TabsTrigger value="organization">
                        <Building2 className="mr-1 size-4" />
                        Verwaltet
                    </TabsTrigger>
                    <TabsTrigger value="location">
                        <MapPin className="mr-1 size-4" />
                        Lokal
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            <DataTable
                data={scopedCategories}
                columns={columns}
                isLoading={isLoading}
                isError={isError}
                onRetry={() => window.location.reload()}
                loadingRowCount={4}
                search={{
                    placeholder: "Kategorien nach Name suchen...",
                    value: searchQuery,
                    onChange: setSearchQuery,
                    filterFn: (row, query) => row.name.toLowerCase().includes(query.trim().toLowerCase()),
                }}
                emptyMessage={
                    scope === "location"
                        ? "Keine lokalen Kategorien vorhanden"
                        : scope === "organization"
                            ? "Keine verwalteten Kategorien vorhanden"
                            : "Noch keine Kategorien vorhanden"
                }
                getRowClassName={() => "cursor-pointer"}
                onRowClick={(row) => {
                    router.push(locationScopedHref(`/menu/categories/${row.id}`, locationId));
                }}
                rowActions={{
                    items: (row) => {
                        const isOrgManaged = row.managed_by === "organization";
                        return [
                            {
                                id: "edit",
                                label: "Bearbeiten",
                                icon: <Pencil className="size-4" />,
                                disabled: isOrgManaged,
                                onSelect: () => setEditCategory(row),
                            },
                            {
                                id: "delete",
                                label: "Löschen",
                                icon: <Trash2 className="size-4" />,
                                variant: "destructive" as const,
                                separatorBefore: true,
                                disabled: isOrgManaged || deleteCategory.isPending,
                                onSelect: () => handleDelete(row),
                            },
                        ];
                    },
                }}
                toolbar={
                    <div className="flex items-center gap-2">
                        <Button onClick={() => setCreateOpen(true)}>
                            <Plus className="size-4" />
                            Erstellen
                        </Button>
                    </div>
                }
            />

            <CreateCategoryDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
                managed_by="location"
                location_id={locationId}
            />

            {editCategory && (
                <EditCategoryDrawer
                    category={editCategory}
                    open={!!editCategory}
                    onOpenChange={(open) => {
                        if (!open) setEditCategory(undefined);
                    }}
                />
            )}
        </div>
    );
}
