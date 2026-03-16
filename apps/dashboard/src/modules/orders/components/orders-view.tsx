"use client";

import { useMemo, useState } from "react";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";
import type { AdminOrder, OrderStatus } from "@starter/types";
import {
    PageDescription,
    PageHeader,
    PageContainer,
    PageTitle,
} from "@/components/layout/page-layout";
import { useSetBreadcrumbs } from "@/components/layout/breadcrumbs/breadcrumbs-context";
import { DataTable } from "@/components/common/data-table";
import StatusBadge from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { formatPriceFromCents } from "@/lib/utils/money";
import { useLocationId } from "@/modules/location/hooks/use-location-id";
import { useAuth } from "@/modules/auth/context/auth-context";
import {
    ORDER_STATUS_BADGE_CONFIG,
    ORDER_STATUS_FILTERS,
    ORDER_STATUS_TRANSITIONS,
    PAYMENT_STATUS_BADGE_CONFIG,
} from "../constants";
import {
    useMarkPaymentReceived,
    useOrder,
    useOrderHistory,
    useOrders,
    useUpdateOrderStatus,
} from "../hooks";

const PAGE_SIZE = 20;

export function OrdersView() {
    const locationId = useLocationId();
    const { authUser } = useAuth();

    useSetBreadcrumbs([
        { label: "Bestellungen", href: `/l/${locationId}/orders` },
    ]);

    const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: PAGE_SIZE,
    });

    const params = useMemo(() => ({
        limit: pagination.pageSize,
        offset: pagination.pageIndex * pagination.pageSize,
        status: statusFilter === "all" ? undefined : statusFilter,
    }), [pagination.pageIndex, pagination.pageSize, statusFilter]);

    const ordersQuery = useOrders(params);
    const orderQuery = useOrder(selectedOrderId ?? undefined);
    const historyQuery = useOrderHistory(selectedOrderId ?? undefined);

    const updateStatusMutation = useUpdateOrderStatus();
    const markPaymentReceivedMutation = useMarkPaymentReceived();

    const orders = ordersQuery.data?.orders ?? [];
    const selectedOrder = orderQuery.data;

    const total = ordersQuery.data?.total ?? 0;
    const pageCount = Math.ceil(total / pagination.pageSize);

    const columns: ColumnDef<AdminOrder>[] = useMemo(() => [
        {
            accessorKey: "order_number",
            header: "Order",
            cell: ({ row }) => <span className="font-mono text-xs">{row.original.order_number}</span>,
        },
        {
            accessorKey: "customer_name",
            header: "Customer",
        },
        {
            accessorKey: "order_type",
            header: "Type",
            cell: ({ row }) => row.original.order_type === "delivery" ? "Delivery" : "Pickup",
        },
        {
            accessorKey: "total",
            header: "Total",
            cell: ({ row }) => <span className="font-medium">{formatPriceFromCents(row.original.total)}</span>,
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => <StatusBadge config={ORDER_STATUS_BADGE_CONFIG[row.original.status]} />,
        },
        {
            accessorKey: "payment_status",
            header: "Payment",
            cell: ({ row }) => {
                const config = PAYMENT_STATUS_BADGE_CONFIG[row.original.payment_status as keyof typeof PAYMENT_STATUS_BADGE_CONFIG];
                if (!config) return row.original.payment_status;
                return <StatusBadge config={config} />;
            },
        },
        {
            accessorKey: "created_at",
            header: "Created",
            cell: ({ row }) => new Date(row.original.created_at).toLocaleString(),
        },
    ], []);

    const nextStatuses = selectedOrder
        ? ORDER_STATUS_TRANSITIONS[selectedOrder.status]
        : [];

    const handleTransition = async (status: OrderStatus) => {
        if (!selectedOrderId) return;

        await updateStatusMutation.mutateAsync({
            id: selectedOrderId,
            input: {
                status,
                reason: `Status changed to ${status}`,
            },
        });
    };

    const handlePaymentReceived = async () => {
        if (!selectedOrderId || !authUser?.id) return;

        await markPaymentReceivedMutation.mutateAsync({
            id: selectedOrderId,
            input: {
                received_by_user_id: authUser.id,
                note: "Marked received from admin dashboard",
            },
        });
    };

    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Bestellungen</PageTitle>
                <PageDescription>
                    Verwalte eingehende Bestellungen, Status-Transitions und manuelle Zahlungen.
                </PageDescription>
            </PageHeader>

            <Tabs
                value={statusFilter}
                onValueChange={(value) => {
                    setStatusFilter(value as OrderStatus | "all");
                    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
            >
                <TabsList>
                    {ORDER_STATUS_FILTERS.map((entry) => (
                        <TabsTrigger key={entry.key} value={entry.key}>
                            {entry.label}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>

            <DataTable
                data={orders}
                columns={columns}
                isLoading={ordersQuery.isLoading}
                isError={ordersQuery.isError}
                onRetry={() => ordersQuery.refetch()}
                emptyMessage="Keine Bestellungen gefunden."
                errorMessage="Bestellungen konnten nicht geladen werden."
                getRowClassName={(row) => row.id === selectedOrderId ? "cursor-pointer bg-muted/40" : "cursor-pointer"}
                onRowClick={(row) => setSelectedOrderId(row.id)}
                pagination={{
                    pageIndex: pagination.pageIndex,
                    pageSize: pagination.pageSize,
                    pageCount,
                    total,
                    onPaginationChange: setPagination,
                }}
            />

            <Card>
                <CardHeader>
                    <CardTitle>Order Details</CardTitle>
                    <CardDescription>
                        {selectedOrder ? `Order ${selectedOrder.order_number}` : "Wähle eine Bestellung aus der Liste."}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {!selectedOrderId && (
                        <p className="text-sm text-muted-foreground">Noch keine Bestellung ausgewählt.</p>
                    )}

                    {selectedOrderId && orderQuery.isLoading && (
                        <p className="text-sm text-muted-foreground">Lade Bestelldetails...</p>
                    )}

                    {selectedOrderId && orderQuery.isError && (
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-destructive">Bestelldetails konnten nicht geladen werden.</p>
                            <Button variant="outline" size="sm" onClick={() => orderQuery.refetch()}>Erneut laden</Button>
                        </div>
                    )}

                    {selectedOrder && (
                        <>
                            <div className="grid gap-3 md:grid-cols-2">
                                <div>
                                    <p className="text-xs text-muted-foreground">Kunde</p>
                                    <p className="text-sm font-medium">{selectedOrder.customer_name}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Telefon</p>
                                    <p className="text-sm font-medium">{selectedOrder.customer_phone}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Order Type</p>
                                    <p className="text-sm font-medium">{selectedOrder.order_type}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Total</p>
                                    <p className="text-sm font-medium">{formatPriceFromCents(selectedOrder.total)}</p>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-2">
                                <p className="text-sm font-medium">Status Actions</p>
                                {nextStatuses.length === 0 ? (
                                    <p className="text-xs text-muted-foreground">Keine weiteren Statuswechsel möglich.</p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {nextStatuses.map((nextStatus) => (
                                            <Button
                                                key={nextStatus}
                                                variant="outline"
                                                size="sm"
                                                disabled={updateStatusMutation.isPending}
                                                onClick={() => handleTransition(nextStatus)}
                                            >
                                                Set {nextStatus}
                                            </Button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <p className="text-sm font-medium">Payment</p>
                                <Button
                                    size="sm"
                                    disabled={
                                        markPaymentReceivedMutation.isPending ||
                                        selectedOrder.payment_status !== "pending" ||
                                        !authUser?.id
                                    }
                                    onClick={handlePaymentReceived}
                                >
                                    Mark Payment Received
                                </Button>
                                {selectedOrder.payment_status !== "pending" && (
                                    <p className="text-xs text-muted-foreground">Zahlung ist bereits {selectedOrder.payment_status}.</p>
                                )}
                            </div>

                            <Separator />

                            <div className="space-y-2">
                                <p className="text-sm font-medium">Status History</p>
                                {historyQuery.isLoading && <p className="text-xs text-muted-foreground">Lade Historie...</p>}
                                {historyQuery.isError && (
                                    <p className="text-xs text-destructive">Historie konnte nicht geladen werden.</p>
                                )}
                                {historyQuery.data && historyQuery.data.length === 0 && (
                                    <p className="text-xs text-muted-foreground">Keine Historieneinträge vorhanden.</p>
                                )}
                                {historyQuery.data && historyQuery.data.length > 0 && (
                                    <ul className="space-y-1 text-xs">
                                        {historyQuery.data.map((entry) => (
                                            <li key={entry.id} className="flex items-center justify-between gap-3 border-b pb-1">
                                                <span>{entry.from_status ?? "-"} {"->"} {entry.to_status}</span>
                                                <span className="text-muted-foreground">{new Date(entry.created_at).toLocaleString()}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </PageContainer>
    );
}
