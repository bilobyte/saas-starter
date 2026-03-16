"use client";

import { PageDescription, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { PageHeader } from "@/components/layout/page-layout";
import { LocationsTable } from "./_components/locations-table";

export default function LocationsPage() {
    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Standorte</PageTitle>
                <PageDescription>Verwalten Sie Ihre Standorte und Filialen.</PageDescription>
            </PageHeader>
            <LocationsTable />
        </PageContainer>
    );
}
