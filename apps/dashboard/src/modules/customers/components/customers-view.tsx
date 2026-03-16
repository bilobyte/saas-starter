"use client";

import { useMemo, useState } from "react";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";
import type { AdminCustomer } from "@starter/types";
import {
    PageDescription,
    PageHeader,
    PageContainer,
    PageTitle,
} from "@/components/layout/page-layout";
import { DataTable } from "@/components/common/data-table";
import { formatPriceFromCents } from "@/lib/utils/money";
import { useLocationId } from "@/modules/location/hooks/use-location-id";
import { useSetBreadcrumbs } from "@/components/layout/breadcrumbs/breadcrumbs-context";
import { useCustomers } from "../hooks";

const PAGE_SIZE = 20;

export function CustomersView() {
    const locationId = useLocationId();

    useSetBreadcrumbs([
        { label: "Kunden", href: `/l/${locationId}/customers` },
    ]);

    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: PAGE_SIZE,
    });

    const params = useMemo(() => ({
        limit: pagination.pageSize,
        offset: pagination.pageIndex * pagination.pageSize,
    }), [pagination.pageIndex, pagination.pageSize]);

    const customersQuery = useCustomers(params);
    const customers = customersQuery.data?.customers ?? [];
    const total = customersQuery.data?.total ?? 0;
    const pageCount = Math.ceil(total / pagination.pageSize);

    const columns: ColumnDef<AdminCustomer>[] = useMemo(() => [
        {
            accessorKey: "customer_name",
            header: "Name",
        },
        {
            accessorKey: "customer_phone",
            header: "Telefon",
        },
        {
            accessorKey: "total_orders",
            header: "Bestellungen",
        },
        {
            accessorKey: "total_spent",
            header: "Umsatz",
            cell: ({ row }) => (
                <span className="font-medium">{formatPriceFromCents(row.original.total_spent)}</span>
            ),
        },
        {
            accessorKey: "last_order_at",
            header: "Letzte Bestellung",
            cell: ({ row }) => new Date(row.original.last_order_at).toLocaleString(),
        },
    ], []);

    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Kunden</PageTitle>
                <PageDescription>
                    Kundenübersicht für diesen Standort basierend auf Bestellhistorie.
                </PageDescription>
            </PageHeader>

            <DataTable
                data={customers}
                columns={columns}
                isLoading={customersQuery.isLoading}
                isError={customersQuery.isError}
                onRetry={() => customersQuery.refetch()}
                emptyMessage="Noch keine Kundendaten vorhanden."
                errorMessage="Kundendaten konnten nicht geladen werden."
                pagination={{
                    pageIndex: pagination.pageIndex,
                    pageSize: pagination.pageSize,
                    pageCount,
                    total,
                    onPaginationChange: setPagination,
                }}
            />
        </PageContainer>
    );
}
