"use client";

import {
    Breadcrumb,
    BreadcrumbSeparator,
    BreadcrumbItem as UiBreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { usePathname } from "next/navigation";
import { BreadcrumbItem, _useBreadcrumbs } from "./breadcrumbs/breadcrumbs-context";

const LABELS: Record<string, string> = {
    settings: "Einstellungen",
    profile: "Profil",
    hours: "Öffnungszeiten",
    branding: "Branding",
    media: "Medien",
    advanced: "Erweitert",
    notifications: "Benachrichtigungen",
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
    const { overrides, labelOverrides } = _useBreadcrumbs();
    const parts = pathname.split("/").filter(Boolean);

    function getLabel(part: string) {
        return labelOverrides[part] ?? formatLabel(part);
    }

    // Build default crumbs intuitively
    const defaultItems: BreadcrumbItem[] = (() => {
        const items: BreadcrumbItem[] = [];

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
