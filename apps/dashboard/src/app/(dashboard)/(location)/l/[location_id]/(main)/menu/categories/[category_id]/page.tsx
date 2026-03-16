"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Building2, FolderOpen, MapPin, Pencil, Trash2 } from "lucide-react";
import { useCategory } from "@/modules/catalog/hooks/queries";
import { useLocationId } from "@/modules/location/hooks/use-location-id";
import { useBreadcrumbDynamic } from "@/components/layout/breadcrumbs/breadcrumbs-context";
import { PageHeader, PageContainer, PageTitle, PageDescription } from "@/components/layout/page-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LocationCategoryProductsTable } from "./_components/category-products-table";
import { EditCategoryDrawer } from "@/modules/catalog/components/drawers/edit-category-drawer";
import Dropdown from "@/components/common/dropdown";

export default function LocationCategoryDetailPage() {
    const { category_id } = useParams<{ category_id: string }>();
    const router = useRouter();
    const locationId = useLocationId();
    const [editOpen, setEditOpen] = useState(false);

    const { data: category, isLoading, isError } = useCategory(category_id, {
        include: ["products"],
    });

    const products = useMemo(() => category?.products ?? [], [category]);

    useBreadcrumbDynamic(category_id, category?.name || "Laden...");

    if (isError) {
        return (
            <PageContainer>
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-sm text-muted-foreground">Kategorie konnte nicht geladen werden.</p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={() => router.back()}>
                        Zurück
                    </Button>
                </div>
            </PageContainer>
        );
    }

    if (isLoading || !category) {
        return (
            <PageContainer>
                <PageHeader>
                    <PageTitle>Kategorie wird geladen...</PageTitle>
                </PageHeader>
            </PageContainer>
        );
    }

    const isLocal = category.managed_by === "location";

    return (
        <PageContainer>
            <PageHeader
                className="flex-row items-center"
                actions={
                    <div className="flex items-center gap-3">
                        {isLocal ? (
                            <Badge variant="outline" className="gap-1">
                                <MapPin className="size-3" />
                                Lokal
                            </Badge>
                        ) : (
                            <Badge variant="secondary" className="gap-1">
                                <Building2 className="size-3" />
                                Von Organisation verwaltet
                            </Badge>
                        )}
                        {isLocal && (
                            <Dropdown
                                items={[
                                    {
                                        label: "Bearbeiten",
                                        icon: Pencil,
                                        onClick: () => setEditOpen(true),
                                    },
                                    {
                                        label: "Löschen",
                                        icon: Trash2,
                                        destructive: true,
                                        onClick: () => { }, // TODO: implement
                                    },
                                ]}
                            />
                        )}
                    </div>
                }
            >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border bg-muted/50">
                    <FolderOpen className="size-5 text-muted-foreground" />
                </div>
                <div className="flex flex-col items-start">
                    <PageTitle>{category.name}</PageTitle>
                    <PageDescription>
                        {products.length} {products.length === 1 ? "Produkt" : "Produkte"} in dieser Kategorie
                    </PageDescription>
                </div>
            </PageHeader>

            <LocationCategoryProductsTable
                products={products}
                locationId={locationId}
            />

            {isLocal && (
                <EditCategoryDrawer
                    category={category}
                    open={editOpen}
                    onOpenChange={setEditOpen}
                />
            )}
        </PageContainer>
    );
}
