"use client";

import { ReactNode } from "react";
import { useLocationId } from "@/modules/location/hooks/use-location-id";
import Link, { LinkProps } from "next/link";

interface LocationScopedLinkProps extends Omit<LinkProps, "href">, React.AnchorHTMLAttributes<HTMLAnchorElement> {
    relativeHref: string;
    children: ReactNode;
}

export const LocationScopedLink = ({
    relativeHref,
    children,
    ...props
}: LocationScopedLinkProps) => {
    const locationId = useLocationId();

    const normalizedHref = relativeHref.startsWith("/") ? relativeHref : `/${relativeHref}`;
    const scopedHref = `/${locationId}${normalizedHref}`;

    return <Link href={scopedHref} {...props}>{children}</Link>;
};
