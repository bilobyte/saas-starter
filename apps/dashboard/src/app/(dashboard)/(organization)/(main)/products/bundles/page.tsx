"use client";

import { useState } from "react";
import { useBundles } from "@/modules/catalog/hooks/queries";
import { PageDescription, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { PageHeader } from "@/components/layout/page-layout";
import { BundlesTable } from "./_components/bundles-table";
import { BundleDialog } from "./_components/bundle-dialog";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

export default function BundlesPage() {
    const [createOpen, setCreateOpen] = useState(false);
    const { data: bundles, isLoading, isError } = useBundles();

    if (isError) {
        return (
            <PageContainer>
                <PageHeader>
                    <PageTitle>
                        Menüs
                    </PageTitle>
                </PageHeader>
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-sm text-muted-foreground">
                        Menüs konnten nicht geladen werden.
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
                        Neues Menü
                    </Button>
                }
            >
                <PageTitle>
                    Menüs
                </PageTitle>
                <PageDescription>
                    Verwalte Menüs und ihre Komponenten
                </PageDescription>
            </PageHeader>
            <BundlesTable
                bundles={bundles ?? []}
                isLoading={isLoading}
            />
            <BundleDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
            />
        </PageContainer>
    );
}
