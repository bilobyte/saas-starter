import { PageDescription, PageHeader, PageContainer, PageTitle } from "@/components/layout/page-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function StaffPage() {
    return (
        <PageContainer>
            <PageHeader>
                <PageTitle>Personal</PageTitle>
                <PageDescription>
                    MVP-Status der Teamverwaltung.
                </PageDescription>
            </PageHeader>

            <Card>
                <CardHeader>
                    <CardTitle>Deferred for MVP</CardTitle>
                    <CardDescription>
                        Vollständige Staff-Verwaltung wird nach MVP umgesetzt.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        Grund: Die minimalen MVP-Operationen für Bestellungen, Checkout-Einstellungen und manuelle Zahlung haben aktuell höhere Priorität.
                        Membership-Verwaltung existiert backend-seitig und kann bis dahin über Admin-Tools/DB gepflegt werden.
                    </p>
                </CardContent>
            </Card>
        </PageContainer>
    );
}
