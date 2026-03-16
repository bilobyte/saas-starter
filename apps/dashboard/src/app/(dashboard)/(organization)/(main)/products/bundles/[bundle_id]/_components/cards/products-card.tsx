"use client";

import type { AdminBundle } from "@starter/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPriceFromCents } from "@/lib/utils/money";
import Link from "next/link";

interface ProductsCardProps {
    bundle: AdminBundle;
}

export function ProductsCard({ bundle }: ProductsCardProps) {
    const components = bundle.components ?? [];

    // Flatten all component items for display
    const allItems = components.flatMap((comp) =>
        (comp.items ?? []).map((item) => ({
            ...item,
            componentName: comp.name,
            minQty: comp.min_quantity,
            maxQty: comp.max_quantity,
        }))
    );

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <CardTitle>Produkte</CardTitle>
                        <CardDescription>
                            {allItems.length} {allItems.length === 1 ? "Produkt" : "Produkte"} in diesem Menü.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-2">
                {allItems.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Keine Produkte vorhanden.</p>
                ) : (
                    allItems.map((item) => (
                        <div
                            key={`${item.bundle_component_id}-${item.product_id}`}
                            className="flex items-center justify-between rounded-md border px-3 py-2.5"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                {item.product?.image_url ? (
                                    <img
                                        src={item.product.image_url}
                                        alt=""
                                        className="size-8 rounded object-cover shrink-0"
                                    />
                                ) : (
                                    <div className="size-8 rounded bg-muted/50 border shrink-0" />
                                )}
                                <div className="min-w-0">
                                    <Link
                                        href={`/products/${item.product_id}`}
                                        className="text-sm font-medium hover:underline truncate block"
                                    >
                                        {item.product?.title ?? "Unbekannt"}
                                    </Link>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="text-xs text-muted-foreground">
                                            {item.componentName}
                                        </span>
                                        {item.is_default && (
                                            <Badge variant="outline" className="text-[10px] h-4">Standard</Badge>
                                        )}
                                        <span className="text-xs text-muted-foreground">
                                            · Menge {item.minQty}–{item.maxQty}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                {item.price_adjustment !== 0 && (
                                    <span className="font-mono text-sm text-muted-foreground">
                                        {item.price_adjustment > 0 ? "+" : ""}
                                        {formatPriceFromCents(item.price_adjustment)}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </CardContent>
        </Card>
    );
}
