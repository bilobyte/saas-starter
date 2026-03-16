"use client";

import { useState } from "react";
import { useCategoryDefinitions } from "@/modules/catalog/hooks/queries";
import { PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { CategoryDefinitionsTable } from "./_components/category-definitions-table/category-definitions-table";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@phosphor-icons/react";
import { CreateCategoryDialog } from "@/modules/catalog/components/dialogs/create-category-dialog";

export default function ProductsCategoriesPage() {
    const [createOpen, setCreateOpen] = useState(false);
    const { data: categories, isLoading, isError } = useCategoryDefinitions({
        include: ["product_definitions"],
        filter: { managed_by: "organization" }
    });


    return (
        <PageContainer>
            <PageHeader
                actions={
                    <Button onClick={() => setCreateOpen(true)}>
                        <PlusIcon />
                        Neue Kategorie
                    </Button>
                }
            >
                <PageTitle>
                    Kategories
                </PageTitle>
            </PageHeader>
            {isError ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-sm text-muted-foreground">
                        Kategorien konnten nicht geladen werden.
                    </p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={() => window.location.reload()}>
                        Erneut versuchen
                    </Button>
                </div>
            ) : (
                <>
                    <CategoryDefinitionsTable categories={categories ?? []} isLoading={isLoading} />
                    <CreateCategoryDialog
                        open={createOpen}
                        managed_by="organization"
                        onOpenChange={setCreateOpen}
                    />
                </>
            )}
        </PageContainer >
    );
}
