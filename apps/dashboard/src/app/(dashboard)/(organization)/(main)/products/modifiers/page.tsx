"use client";

import { useState } from "react";
import { useModifierDefinitions } from "@/modules/catalog/hooks/queries";
import { PageDescription, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { PageHeader } from "@/components/layout/page-layout";
import { ModifierDefinitionsTable } from "./_components/modifier-definitions-table";
import { ModifierDefinitionDialog } from "@/app/(dashboard)/(organization)/(main)/products/modifiers/_components/dialogs/modifier-definition-dialog";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

export default function ModifiersPage() {
    const [createOpen, setCreateOpen] = useState(false);
    const { data: modifierDefinitions, isLoading, isError } = useModifierDefinitions({
        filter: {
            managed_by: "organization"
        }
    });

    if (isError) {
        return (
            <PageContainer>
                <PageHeader>
                    <PageTitle>
                        Extras
                    </PageTitle>
                </PageHeader>
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-sm text-muted-foreground">
                        Extras konnten nicht geladen werden.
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
                        Erstellen
                    </Button>
                }
            >
                <PageTitle>
                    Extras
                </PageTitle>
            </PageHeader>

            <ModifierDefinitionsTable
                modifierDefinitions={modifierDefinitions ?? []}
                isLoading={isLoading}
            />

            <ModifierDefinitionDialog
                open={createOpen}
                onOpenChange={setCreateOpen}
            />
        </PageContainer>
    );
}
