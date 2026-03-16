"use client";

import Link from "next/link";
import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageErrorState, PageLoadingState } from "@/components/common/page-states";
import { formatPriceFromCents } from "@/lib/utils/money";
import { locationScopedHref } from "@/modules/location/utils";
import { useLocationId } from "@/modules/location/hooks/use-location-id";
import { useLocationAnalyticsSummary } from "@/modules/analytics";

export default function LocationDashboardPage() {
    const locationId = useLocationId();
    const summaryQuery = useLocationAnalyticsSummary(locationId);

    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Dashboard</PageTitle>
                <PageDescription>
                    Tägliche Übersicht für den Standortbetrieb.
                </PageDescription>
            </PageHeader>

            {summaryQuery.isLoading && (
                <PageLoadingState
                    title="Kennzahlen werden geladen"
                    description="Die aktuellen Standortdaten werden vorbereitet."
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
                                <CardTitle>Offene Bestellungen</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">
                                {summaryQuery.data.open_orders}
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
                        <Card>
                            <CardHeader>
                                <CardTitle>Ausgeliefert heute</CardTitle>
                            </CardHeader>
                            <CardContent className="text-2xl font-semibold">
                                {summaryQuery.data.delivered_today}
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Schnellnavigation</CardTitle>
                            <CardDescription>Direkter Zugriff auf Kernaktionen.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-4 text-sm">
                            <Link className="text-primary hover:underline" href={locationScopedHref("/orders", locationId)}>Bestellungen</Link>
                            <Link className="text-primary hover:underline" href={locationScopedHref("/analytics", locationId)}>Analysen</Link>
                            <Link className="text-primary hover:underline" href={locationScopedHref("/settings", locationId)}>Einstellungen</Link>
                        </CardContent>
                    </Card>
                </>
            )}
        </PageContainer>
    );
}
