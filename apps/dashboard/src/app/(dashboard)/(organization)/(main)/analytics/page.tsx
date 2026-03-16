"use client";

import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageErrorState, PageLoadingState } from "@/components/common/page-states";
import { formatPriceFromCents } from "@/lib/utils/money";
import { useOrganizationAnalyticsSummary } from "@/modules/analytics";

export default function OrganizationAnalyticsPage() {
    const summaryQuery = useOrganizationAnalyticsSummary();

    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Analysen</PageTitle>
                <PageDescription>Heutige Organisationskennzahlen im Überblick.</PageDescription>
            </PageHeader>

            {summaryQuery.isLoading && (
                <PageLoadingState
                    title="Analysen werden geladen"
                    description="Die aktuellen Metriken werden abgerufen."
                />
            )}

            {summaryQuery.isError && (
                <PageErrorState
                    title="Analysen konnten nicht geladen werden"
                    description="Bitte versuche es erneut."
                    onRetry={() => summaryQuery.refetch()}
                />
            )}

            {summaryQuery.data && (
                <div className="grid gap-4 md:grid-cols-3">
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
                    <Card>
                        <CardHeader>
                            <CardTitle>Stornoquote heute</CardTitle>
                        </CardHeader>
                        <CardContent className="text-2xl font-semibold">
                            {summaryQuery.data.cancellation_rate.toFixed(1)}%
                        </CardContent>
                    </Card>
                </div>
            )}
        </PageContainer>
    );
}
