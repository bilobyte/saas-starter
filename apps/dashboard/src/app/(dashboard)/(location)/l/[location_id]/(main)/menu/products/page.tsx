"use client";

import {
    PageHeader,
    PageContainer,
    PageTitle
} from "@/components/layout/page-layout";
import { ProductsTable } from "./_components/products-table/products-table";

export default function MenuPage() {
    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>
                    Speisekarte
                </PageTitle>
            </PageHeader>
            <ProductsTable />
        </PageContainer>
    );
}
