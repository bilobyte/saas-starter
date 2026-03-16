import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { locationScopedHref } from "@/modules/location/utils";

const SECTIONS = [
    { label: "Öffnungszeiten", path: "/settings/hours" },
    { label: "Benachrichtigungen", path: "/settings/notifications" },
    { label: "Personal", path: "/settings/staff" },
    { label: "Markendesign", path: "/settings/branding" },
    { label: "Erweitert", path: "/settings/advanced" },
];

interface LocationSettingsNavigationCardProps {
    locationId: string;
}

export function LocationSettingsNavigationCard({
    locationId,
}: LocationSettingsNavigationCardProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Weitere Einstellungen</CardTitle>
                <CardDescription>
                    Oeffne zusaetzliche Bereiche fuer Kommunikation, Team und Branding.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                {SECTIONS.map((section) => (
                    <Link
                        key={section.path}
                        className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-muted"
                        href={locationScopedHref(section.path, locationId)}
                    >
                        <span>{section.label}</span>
                        <span className="text-muted-foreground">Öffnen</span>
                    </Link>
                ))}
            </CardContent>
        </Card>
    );
}
