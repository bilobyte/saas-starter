"use client";

import Link from "next/link";
import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageErrorState, PageLoadingState } from "@/components/common/page-states";
import { formatPriceFromCents } from "@/lib/utils/money";
import { useOrganizationAnalyticsSummary } from "@/modules/analytics";

export default function OrganizationDashboardPage() {
    const summaryQuery = useOrganizationAnalyticsSummary();

    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Organisation Dashboard</PageTitle>
                <PageDescription>
                    Zentrale Übersicht für den heutigen Betriebsstatus.
                </PageDescription>
            </PageHeader>

            {summaryQuery.isLoading && (
                <PageLoadingState
                    title="Kennzahlen werden geladen"
                    description="Die heutigen Organisationsdaten werden vorbereitet."
                />
            )}

            {summaryQuery.isError && (
                <PageErrorState
                    title="Kennzahlen konnten nicht geladen werden"
                    description="Bitte versuche es erneut."
                    onRetry={() => summaryQuery.refetch()}
                />
            )}

            {summaryQuery.data && (
                <>
                    <div className="grid gap-4 md:grid-cols-3">
                        <Card>
                            <CardHeader>
                                <CardTitle>Aktive Standorte</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">
                                {summaryQuery.data.active_locations}
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Bestellungen heute</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">
                                {summaryQuery.data.orders_today}
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Umsatz heute</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">
                                {formatPriceFromCents(summaryQuery.data.revenue_today)}
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Schnellnavigation</CardTitle>
                            <CardDescription>Direkter Zugriff auf Kernbereiche.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-4 text-sm">
                            <Link className="text-primary hover:underline" href="/products">Produkte</Link>
                            <Link className="text-primary hover:underline" href="/analytics">Analysen</Link>
                            <Link className="text-primary hover:underline" href="/settings/locations">Standorte</Link>
                        </CardContent>
                    </Card>
                </>
            )}
        </PageContainer>
    );
}
