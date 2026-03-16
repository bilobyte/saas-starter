"use client";

import {
    Breadcrumb,
    BreadcrumbSeparator,
    BreadcrumbItem as UiBreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { usePathname, useParams } from "next/navigation";
import { BreadcrumbItem, _useBreadcrumbs } from "./breadcrumbs/breadcrumbs-context";

const LABELS: Record<string, string> = {
    settings: "Einstellungen",
    users: "Mitarbeiter",
    staff: "Personal",
    locations: "Standorte",
    tags: "Tags",
    tax: "Steuern",
    menu: "Speisekarte",
    orders: "Bestellungen",
    products: "Produkte",
    categories: "Kategorien",
    modifiers: "Modifikatoren",
    bundles: "Menüs",
    analytics: "Analysen",
    "pricing-taxes": "Preise & Steuern",
    "order-handling": "Bestellabwicklung",
    fulfillment: "Erfüllung",
    hours: "Öffnungszeiten",
    branding: "Branding",
    media: "Medien",
    advanced: "Erweitert",
    marketing: "Marketing",
    customers: "Kunden",
    notifications: "Benachrichtigungen",
    payments: "Zahlungen",
};

function formatLabel(part: string) {
    if (!isNaN(Number(part)) || part.length > 20) {
        // likely an ID or UUID
        return part;
    }
    return LABELS[part] ?? part.replace(/-/g, " ");
}

export default function TopbarBreadcrumbs() {
    const pathname = usePathname();
    const params = useParams();
    const { overrides, labelOverrides } = _useBreadcrumbs();

    const locationId = params.location_id as string | undefined;
    const parts = pathname.split("/").filter(Boolean);

    function getLabel(part: string) {
        return labelOverrides[part] ?? formatLabel(part);
    }

    // Build default crumbs intuitively
    const defaultItems: BreadcrumbItem[] = (() => {
        const items: BreadcrumbItem[] = [];

        // Handle Location Scope
        const isLocationRoute = parts[0] === "l" && parts.length > 1;

        if (isLocationRoute) {
            items.push({
                label: "Dashboard",
                href: `/l/${parts[1]}`
            });

            let currentHref = `/l/${parts[1]}`;
            // start from index 2, skipping "l" and locationId
            for (let i = 2; i < parts.length; i++) {
                currentHref += `/${parts[i]}`;
                items.push({
                    label: getLabel(parts[i]),
                    href: currentHref
                });
            }
        } else {
            // Handle Organization Scope
            items.push({
                label: "Dashboard",
                href: `/`
            });

            let currentHref = "";
            for (let i = 0; i < parts.length; i++) {
                currentHref += `/${parts[i]}`;
                items.push({
                    label: getLabel(parts[i]),
                    href: currentHref
                });
            }
        }

        return items;
    })();

    // Apply deepest override: longest matching scope prefix of pathname
    const overrideItems = (() => {
        const scopes = Object.keys(overrides);
        if (scopes.length === 0) return null;

        // pick the override whose scope is a prefix of pathname and is longest
        const match = scopes
            .filter((s) => pathname.startsWith(s))
            .sort((a, b) => b.length - a.length)[0];

        return match ? overrides[match] : null;
    })();

    // To prevent empty breadcrumb items, default to Dashboard if empty
    const items = overrideItems ?? defaultItems;

    return (
        <Breadcrumb>
            <BreadcrumbList>
                {items.length === 0 && (
                    <UiBreadcrumbItem>
                        <BreadcrumbPage>Dashboard</BreadcrumbPage>
                    </UiBreadcrumbItem>
                )}
                {items.map((item, index) => {
                    const isLast = index === items.length - 1;
                    return (
                        <div key={`${item.label}-${index}`} className="hidden md:flex items-center">
                            <UiBreadcrumbItem>
                                {item.href && !isLast ? (
                                    <BreadcrumbLink href={item.href} className="capitalize">{item.label}</BreadcrumbLink>
                                ) : (
                                    <BreadcrumbPage className="capitalize">{item.label}</BreadcrumbPage>
                                )}
                            </UiBreadcrumbItem>
                            {!isLast && <BreadcrumbSeparator className="mx-2" />}
                        </div>
                    );
                })}
            </BreadcrumbList>
        </Breadcrumb>
    );
}