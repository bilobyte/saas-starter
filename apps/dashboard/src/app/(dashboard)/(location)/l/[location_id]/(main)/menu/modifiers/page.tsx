"use client";

import {
    PageHeader,
    PageContainer,
    PageTitle,
    PageDescription,
} from "@/components/layout/page-layout";
import { LocationModifiersTable } from "./_components/modifiers-table";

export default function LocationModifiersPage() {

    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Extras</PageTitle>
                <PageDescription>
                    Verwalte Extras an diesem Standort. Du siehst sowohl Extras die von der Organisation verwaltet werden als auch lokale Extras.
                </PageDescription>
            </PageHeader>
            <LocationModifiersTable />
        </PageContainer>
    );
}
