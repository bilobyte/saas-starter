"use client";

import { useState } from "react";
import { useTags } from "@/modules/catalog/hooks/queries";
import { PageContainer, PageHeader, PageTitle } from "@/components/layout/page-layout";
import { TagsTable } from "./_components/tags-table";
import { CreateTagDialog } from "./_components/create-tag-dialog";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@phosphor-icons/react";

export default function ProductsTagsPage() {
    const [createOpen, setCreateOpen] = useState(false);
    const { data: tags, isLoading, isError } = useTags();

    if (isError) {
        return (
            <PageContainer>
                <PageHeader >
                    <PageTitle>
                        Tags
                    </PageTitle>
                </PageHeader>
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-sm text-muted-foreground">
                        Tags konnten nicht geladen werden.
                    </p>
                    <Button variant="outline" size="sm" className="mt-4" onClick={() => window.location.reload()}>
                        Erneut versuchen
                    </Button>
                </div>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader
                actions={
                    <Button onClick={() => setCreateOpen(true)}>
                        <PlusIcon />
                        Neuer Tag
                    </Button>
                }
            >
                <PageTitle>
                    Tags
                </PageTitle>
            </PageHeader>
            <TagsTable tags={tags ?? []} isLoading={isLoading} />
            <CreateTagDialog open={createOpen} onOpenChange={setCreateOpen} />
        </PageContainer>
    );
}
