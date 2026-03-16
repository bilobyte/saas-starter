"use client";

import Link from "next/link";
import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function OrganizationDashboardPage() {
    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Dashboard Starter</PageTitle>
                <PageDescription>
                    Generische Organisationsansicht als Ausgangspunkt fuer dein SaaS.
                </PageDescription>
            </PageHeader>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Auth & Access</CardTitle>
                        <CardDescription>Supabase Auth, Rollen und Memberships.</CardDescription>
                    </CardHeader>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Organization Core</CardTitle>
                        <CardDescription>Organisation, Standorte und Profile als Basis-Domain.</CardDescription>
                    </CardHeader>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Admin Shell</CardTitle>
                        <CardDescription>Sidebar, Topbar, Settings und modulare Feature-Struktur.</CardDescription>
                    </CardHeader>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Schnellnavigation</CardTitle>
                    <CardDescription>Starter-relevante Bereiche.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-4 text-sm">
                    <Link className="text-primary hover:underline" href="/settings/locations">Standorte</Link>
                    <Link className="text-primary hover:underline" href="/settings/users">Benutzer</Link>
                    <Link className="text-primary hover:underline" href="/settings/assets">Assets</Link>
                </CardContent>
            </Card>
        </PageContainer>
    );
}
