"use client";

import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import ProductDefinitionsTable from "./_components/product-definitions-table";

export default function ProductsPage() {
    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>
                    Produkte
                </PageTitle>
                <PageDescription>
                    Globale Produkte deiner Organisation
                </PageDescription>
            </PageHeader>
            <ProductDefinitionsTable />
        </PageContainer>
    );
}
