"use client";

import type { AdminProduct } from "@starter/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lock } from "lucide-react";
import { PRODUCT_STATUS_BADGE_CONFIG } from "@/modules/catalog/constants";
import StatusBadge from "@/components/common/status-badge";
import { DetailRow } from "@/components/ui/detail-row";

interface GeneralCardProps {
    product: AdminProduct;
    readonly?: boolean;
}

export function GeneralCard({ product, readonly }: GeneralCardProps) {
    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <CardTitle className="flex items-center gap-2">
                                Allgemein
                                {readonly && (
                                    <Lock className="size-3.5 text-muted-foreground" />
                                )}
                            </CardTitle>
                            <CardDescription>
                                {readonly
                                    ? "Diese Daten werden von der Organisation verwaltet."
                                    : "Basisdaten und Kategorisierung dieses Produkts."}
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                            <StatusBadge config={PRODUCT_STATUS_BADGE_CONFIG[product.status]} />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <DetailRow
                        label="Produkt-ID"
                        value={<span className="font-mono text-xs">{product.identity ?? "–"}</span>}
                    />
                    <DetailRow label="Kategorie" value={
                        <Badge variant="outline">
                            {product.category?.name ?? "–"}
                        </Badge>
                    }
                    />
                    <DetailRow
                        label="Beschreibung"
                        value={
                            product.description ? (
                                <div
                                    className="prose prose-sm max-w-none text-sm"
                                    dangerouslySetInnerHTML={{ __html: product.description }}
                                />
                            ) : (
                                "Keine Beschreibung hinterlegt."
                            )
                        }
                    />
                </CardContent>
            </Card>

            {/* TODO: Add EditGeneralDrawer for local products */}
        </>
    );
}
