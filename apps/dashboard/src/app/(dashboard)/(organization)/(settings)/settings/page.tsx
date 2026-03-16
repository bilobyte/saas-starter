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
                        <CardTitle>Personal</CardTitle>
                        <CardDescription>Profileinstellungen und Zugriffe verwalten.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link className="text-sm text-primary hover:underline" href="users">
                            Zum Bereich
                        </Link>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Standorte</CardTitle>
                        <CardDescription>Neue Standorte hinzufügen und verwalten.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link className="text-sm text-primary hover:underline" href="locations">
                            Zum Bereich
                        </Link>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Steuern</CardTitle>
                        <CardDescription>Steuereinstellungen und Regeln verwalten.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link className="text-sm text-primary hover:underline" href="tax">
                            Zum Bereich
                        </Link>
                    </CardContent>
                </Card>
            </div>
        </PageContainer >
    );
}
