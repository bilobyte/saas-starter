import Link from "next/link";
import { PageContainer } from "@/components/layout/page-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeaderDeprecated } from "@/components/layout/page-header_deprecated";

export default function SettingsPage() {
    return (
        <PageContainer className="gap-6">
            <PageHeaderDeprecated
                title="Einstellungen"
            />

            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Profil</CardTitle>
                        <CardDescription>Persoenliche Daten und Anzeigeeinstellungen verwalten.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link className="text-sm text-primary hover:underline" href="profile">
                            Zum Bereich
                        </Link>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Starter-Hinweis</CardTitle>
                        <CardDescription>Erweitere diese Einstellungen mit eigenen generischen Modulen.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <span className="text-sm text-muted-foreground">Keine weiteren Starter-Module vorkonfiguriert.</span>
                    </CardContent>
                </Card>
            </div>
        </PageContainer >
    );
}
