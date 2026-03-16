"use client";

import Link from "next/link";
import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { locationScopedHref } from "@/modules/location/utils";
import { useLocationId } from "@/modules/location/hooks/use-location-id";

export default function LocationDashboardPage() {
    const locationId = useLocationId();

    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Dashboard</PageTitle>
                <PageDescription>
                    Generische Standortansicht fuer standortbezogene Features.
                </PageDescription>
            </PageHeader>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Location Settings</CardTitle>
                        <CardDescription>Eigene Konfiguration pro Standort.</CardDescription>
                    </CardHeader>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Membership Context</CardTitle>
                        <CardDescription>Standortbezogene Berechtigungen und Rollen.</CardDescription>
                    </CardHeader>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Starter Extension Point</CardTitle>
                        <CardDescription>Hier koennen spaeter domain-spezifische Features pro Standort entstehen.</CardDescription>
                    </CardHeader>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Schnellnavigation</CardTitle>
                    <CardDescription>Starter-relevante Standortbereiche.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4 text-sm">
                    <Link className="text-primary hover:underline" href={locationScopedHref("/settings", locationId)}>Allgemein</Link>
                    <Link className="text-primary hover:underline" href={locationScopedHref("/settings/media", locationId)}>Medien</Link>
                    <Link className="text-primary hover:underline" href={locationScopedHref("/settings/staff", locationId)}>Team</Link>
                </CardContent>
            </Card>
        </PageContainer>
    );
}
