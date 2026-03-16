"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useCategoryDefinition } from "@/modules/catalog/hooks/queries";
import { useDeleteCategoryDefinition } from "@/modules/catalog/hooks/mutations";
import { usePrompt } from "@/hooks/use-prompt";
import { Button } from "@/components/ui/button";
import { FolderOpen, Pencil, Trash2 } from "lucide-react";
import { CATEGORY_KINDS } from "@/modules/catalog/constants";
import { PageDescription, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { CategoryProductsTable } from "./_components/category-products-table";
import { EditCategoryDefinitionDrawer } from "@/modules/catalog/components/drawers/edit-category-definition-drawer";
import { CategoryDetailSkeleton } from "./_components/category-detail-skeleton";
import { PageHeader } from "@/components/layout/page-layout";
import Dropdown from "@/components/common/dropdown";

export default function CategoryDetailPage() {
    const { category_id } = useParams<{ category_id: string }>();
    const router = useRouter();
    const prompt = usePrompt();
    const { data: category, isLoading, isError } = useCategoryDefinition(category_id, {
        include: ["product_definitions"]
    });

    const deleteCategory = useDeleteCategoryDefinition();

    const [editOpen, setEditOpen] = useState(false);

    const products = category?.product_definitions ?? [];

    const handleDelete = async () => {
        const confirmed = await prompt({
            title: "Kategorie löschen",
            description: `Du bist dabei die Kategorie "${category?.name}" zu löschen. Diese Aktion kann nicht rückgängig gemacht werden.`,
            confirmText: "Löschen",
        });

        if (confirmed) {
            deleteCategory.mutate(category_id, {
                onSuccess: () => router.push("/products/categories"),
            });
        }
    };

    if (isError) {
        return (
            <PageContainer>
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-sm text-muted-foreground">
                        Kategorie konnte nicht geladen werden.
                    </p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={() => router.back()}>
                        Zurück
                    </Button>
                </div>
            </PageContainer>
        );
    }

    if (isLoading) {
        return (
            <PageContainer>
                <CategoryDetailSkeleton />
            </PageContainer>
        );
    }

    const kindConfig = CATEGORY_KINDS.find((k) => k.value === category?.kind);
    const KindIcon = kindConfig?.icon ?? FolderOpen;

    return (
        <PageContainer>
            <PageHeader
                className="flex-row items-center"
                actions={
                    <div className="flex items-center justify-between gap-4">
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
                                    onClick: handleDelete,
                                },
                            ]}
                        />
                    </div>
                }
            >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border bg-muted/50">
                    <KindIcon className="size-5 text-muted-foreground" />
                </div>
                <div className="flex flex-col items-start">
                    <PageTitle>
                        {category?.name}
                    </PageTitle>
                    <PageDescription>
                        {kindConfig ? `${kindConfig.label} · ` : ""}{products.length} Produkte
                    </PageDescription>
                </div>
            </PageHeader>

            <CategoryProductsTable products={products} />

            <EditCategoryDefinitionDrawer
                categoryDefinition={category!}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </PageContainer>
    );
}
