"use client";


import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { LocationCategoriesTable } from "./_components/categories-table";

export default function LocationCategoriesPage() {
    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Kategorien</PageTitle>
                <PageDescription>
                    Verwalte Kategorien an diesem Standort. Organisation-Kategorien sind schreibgeschutzt, lokale Kategorien kannst du erstellen und bearbeiten.
                </PageDescription>
            </PageHeader>
            <LocationCategoriesTable />
        </PageContainer>
    );
}
